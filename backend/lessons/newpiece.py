"""A piece the kit does not have, built while a lesson is being written.

When the lesson writer finds no piece that can picture the idea, it sends a kit request. A model call (the piece
builder, engine/prompts/piece_builder.md) writes one new piece for exactly that request, with its own answer cases.
The new-piece gate (engine/kit/gate.py) tests it; what fails goes back to the builder with the reasons, up to
MAX_PIECE_ROUNDS times. A piece that passes joins the kit at once, with no person signing off (decided by Deesha on
Dec 11 and Dec 13, 2026), and the writer is asked again with it. The lesson that uses it then goes through the
checker, the robot and the second reader like any other. A piece that never passes leaves things as before: the
request is kept for people and the page gets no lesson.

Built pieces live in the kit folder beside the database (engine/kit/assemble.extra_dir()), so they outlast a deploy:
    pieces/<name>.js     the file             cases/<name>.json  its answer cases
    specs.json           what the gate read   photos/<name>.png  its sample, as a record
    CHANGELOG.json       when, why, and how many rounds it took
    retired/             pieces taken out again (`retire`): the first lesson that used it was not clear, or a person took it out
A built piece is always a new piece: nothing a lesson already uses can change under it. Only the names and the
gate's reasons are logged, never the request, the file or the lesson.
"""
import asyncio
import datetime
import fcntl
import json
import os
import re
import shutil
import tempfile
import time
from dataclasses import dataclass, field
from pathlib import Path

from .config import MAX_PIECE_ROUNDS
from .engine.kit import assemble, catalog, gate


@dataclass
class Made:
    name: str | None = None
    model_calls: int = 0
    rounds: int = 0
    history: list = field(default_factory=list)
    seconds: float = 0.0


def _log(**fields):
    print('lesson piece ' + ' '.join(f'{key}={value}' for key, value in fields.items()), flush=True)


def context(request, brief):
    """What the builder is given: the request, the lesson's skill and problem, the kit's groups and taken names, the
    helper reference, and one or two piece files to copy from."""
    files = assemble.index()
    examples = []
    for name in [request.get('piece')] + list((brief.get('pieces') or {}).get('suggested') or []) + ['tape']:
        if isinstance(name, str) and name in files and name not in examples and name != 'write':
            examples.append(name)
        if len(examples) == 2:
            break
    return {
        'request': {key: str(value)[:600] for key, value in request.items()},
        'lesson': {'skill': brief.get('skill'), 'problem': (brief.get('item') or {}).get('problem'), 'slip': (brief.get('item') or {}).get('slip')},
        'groups': list(catalog.GROUPS),
        'taken_names': sorted(set(files) | {n for n, p in catalog.PIECES.items()}),
        'helpers': (assemble.HERE / 'HELPERS.md').read_text(encoding='utf-8'),
        'copy_from': {name: files[name].read_text(encoding='utf-8') for name in examples},
    }


def _write(path, text):
    """Write a file whole or not at all: another process may be reading the kit."""
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(f'.{path.name}.{os.getpid()}.tmp')
    tmp.write_text(text, encoding='utf-8')
    os.replace(tmp, path)


def keep(folder, name, text, cases, verdict, photo, *, why='', rounds=0, model=''):
    """Add an accepted piece to the kit on the server."""
    folder = Path(folder)
    _write(folder / 'cases' / f'{name}.json', json.dumps({'piece': name, 'cases': cases}, ensure_ascii=False))
    if photo and Path(photo).exists():
        (folder / 'photos').mkdir(parents=True, exist_ok=True)
        shutil.move(photo, folder / 'photos' / f'{name}.png')   # not os.replace: on the server the two folders are on different disks
    specs_file = folder / 'specs.json'
    try:
        data = json.loads(specs_file.read_text()) if specs_file.exists() else {}
    except ValueError:
        data = {}
    for key, value in (('specs', verdict.spec), ('code', verdict.code), ('room', verdict.room)):
        data.setdefault(key, {})[name] = value
    # The file goes in before its spec: the catalog only takes in a spec whose file is there.
    _write(folder / 'pieces' / f'{name}.js', text)
    _write(specs_file, json.dumps(data, ensure_ascii=False))
    log_file = folder / 'CHANGELOG.json'
    try:
        entries = json.loads(log_file.read_text()) if log_file.exists() else []
    except ValueError:
        entries = []
    entries.append({'when': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'), 'piece': name, 'kind': 'new piece',
                    'why': str(why)[:300], 'by': 'piece builder', 'model': model, 'rounds': rounds, 'gate_seconds': verdict.seconds,
                    'actions': sorted((verdict.spec or {}).get('ops', {})), 'room': verdict.room, 'notes': verdict.notes})
    _write(log_file, json.dumps(entries, indent=1, ensure_ascii=False))
    catalog.refresh()


def unseen(names):
    """Which of these pieces were built on the server and have not been in a lesson that was found clear yet."""
    return [name for name in names if catalog.PIECES.get(name, {}).get('built_on_server') and not catalog.PIECES[name].get('passed')]


def passed(names, *, folder=None):
    """A lesson that uses these built pieces was found clear: from now on they are like any other piece."""
    folder = Path(folder) if folder else assemble.extra_dir()
    names = unseen(names)
    if folder is None or not names:
        return
    with open(folder / '.gate.lock', 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        try:
            data = json.loads((folder / 'specs.json').read_text())
            now = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds')
            data.setdefault('passed', {}).update({name: now for name in names if name in (data.get('specs') or {})})
            _write(folder / 'specs.json', json.dumps(data, ensure_ascii=False))
        except (OSError, ValueError):
            return
        finally:
            fcntl.flock(lock, fcntl.LOCK_UN)
    catalog.refresh()


def retire(name, why, *, folder=None, by='lesson check'):
    """Take a built piece out of the kit, so no other lesson picks it. Its file is kept in retired/ for people to look at, and lessons
    that already use it keep playing: every stored lesson carries its own copy. Returns whether there was one to take out.
    A piece that came with the app is never touched."""
    folder = Path(folder) if folder else assemble.extra_dir()
    if folder is None or not re.fullmatch(r'[a-z][a-z0-9]{1,23}', str(name or '')) or not (folder / 'pieces' / f'{name}.js').exists():
        return False
    with open(folder / '.gate.lock', 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        try:
            specs_file, out = folder / 'specs.json', folder / 'retired'
            try:
                data = json.loads(specs_file.read_text()) if specs_file.exists() else {}
            except ValueError:
                data = {}
            for part in ('specs', 'code', 'room', 'passed'):
                (data.get(part) or {}).pop(name, None)
            # Out of the list first, then the file: nothing is ever offered that is not there.
            _write(specs_file, json.dumps(data, ensure_ascii=False))
            out.mkdir(parents=True, exist_ok=True)
            os.replace(folder / 'pieces' / f'{name}.js', out / f'{name}.js')
            if (folder / 'cases' / f'{name}.json').exists():
                os.replace(folder / 'cases' / f'{name}.json', out / f'{name}.json')
            log_file = folder / 'CHANGELOG.json'
            try:
                entries = json.loads(log_file.read_text()) if log_file.exists() else []
            except ValueError:
                entries = []
            entries.append({'when': datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'), 'piece': name, 'kind': 'retired', 'why': str(why)[:300], 'by': by})
            _write(log_file, json.dumps(entries, indent=1, ensure_ascii=False))
        finally:
            fcntl.flock(lock, fcntl.LOCK_UN)
    catalog.refresh()
    _log(retired=name)
    return True


def check_and_keep(name, text, cases, folder, *, why='', rounds=0, model=''):
    """Run the gate and, if the piece passes, add it to the kit. One at a time across every process on the server."""
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    with open(folder / '.gate.lock', 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        try:
            with tempfile.TemporaryDirectory(prefix='sidekick-piece-') as work:
                photo = Path(work) / 'photo.png'
                verdict = gate.check(name, text, cases, Path(work) / 'gate', photo=photo)
                if verdict.ok:
                    keep(folder, name, text, cases, verdict, photo, why=why, rounds=rounds, model=model)
                return verdict
        finally:
            fcntl.flock(lock, fcntl.LOCK_UN)


def _parse(answer):
    if not isinstance(answer, dict):
        return None, None, None
    cases = answer.get('cases')
    if isinstance(cases, dict) and isinstance(cases.get('cases'), list):
        cases = cases['cases']
    name = answer.get('name')
    return (name.strip() if isinstance(name, str) else name), answer.get('file'), cases


async def make(request, brief, adapter, *, rounds=MAX_PIECE_ROUNDS):
    """Build, test and keep one new piece for a kit request. Returns Made; Made.name is None when no piece passed."""
    made, started = Made(), time.monotonic()
    folder = assemble.extra_dir()
    if folder is None:
        made.history.append({'stage': 'piece', 'problems': ['this server has no kit folder, so a new piece cannot be kept']})
        return made
    if not gate.available():
        made.history.append({'stage': 'piece', 'problems': ['the new-piece gate cannot run here (it needs Node.js, the acorn parser and the browser check)']})
        return made
    asked, previous, problems = context(request, brief), None, []
    for attempt in range(1, rounds + 1):
        answer = await adapter.piece(asked, previous, problems)
        made.model_calls += 1
        made.rounds = attempt
        name, text, cases = _parse(answer)
        try:
            verdict = await asyncio.to_thread(check_and_keep, name, text, cases, folder, why=request.get('need', ''), rounds=attempt, model=getattr(adapter, 'model', ''))
        except RuntimeError as error:   # the gate itself could not run (no parser, no browser): not the piece's fault
            made.history.append({'stage': 'piece', 'problems': [f'the new-piece gate could not run: {str(error)[:200]}']})
            break
        _log(round=attempt, piece=str(name)[:24], ok=verdict.ok, step=verdict.step or '-', seconds=verdict.seconds)
        if verdict.ok:
            made.name = name
            break
        problems = [f'{verdict.step}: {problem}' for problem in verdict.problems]
        made.history.append({'stage': 'piece', 'problems': problems[:12]})
        previous = {'name': name, 'file': text if isinstance(text, str) else '', 'cases': cases}
    made.seconds = round(time.monotonic() - started, 1)
    return made
