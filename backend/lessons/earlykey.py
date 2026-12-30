"""The answer key, worked out while the upload is still being checked.

A lesson starts with one model call: the right answer to the problem the child missed, written as plain arithmetic
that code then re-works exactly (writer.key, findings.apply_key). That call used to run when the lesson was asked
for, after the upload was done. Now, as soon as a problem has been checked as not right and matched to a skill, its
key is asked for in the background, beside the rest of that problem's checking, and kept on the problem
(homework_problems.lesson_key_json). The lesson then uses the kept key and starts at the writing step.

Nothing here can hold an upload back or change what it shows: the call runs beside the upload, through its own small
allowance of model calls (so the upload's own calls never wait on it), and any failure leaves the problem as it was,
in which case the lesson asks for the key itself, as before. The request is exactly the one the lesson would send:
the same problem, with the child's name and the family's email taken out.
"""
import asyncio
import contextvars
import json
import os

from .config import LessonSettings

AT_ONCE = 3          # early keys running at the same moment, beside the upload's own model calls
PENDING_SECONDS = 90  # a key still marked as being worked out after this is taken as lost
WAIT_SECONDS = 25     # how long a lesson waits for a key that is still being worked out before asking for it itself
_GATE = None
_TASKS = set()


def _log(**fields):
    print('lesson key ' + ' '.join(f'{key}={value}' for key, value in fields.items()), flush=True)


def wanted(settings=None):
    """Only when lessons are built on their own for math: otherwise the key would be worked out for nothing."""
    from backend import provider
    settings = settings or LessonSettings.from_env()
    fixtures = os.getenv('SIDEKICK_FIXTURE_MODE', '').lower() == 'true'
    return bool(settings.enabled and settings.autobuild and 'math' in settings.subjects and provider.model_configured('lessons') and not fixtures)


def adapter():
    from .writer import ModelLessonAdapter
    global _GATE
    if _GATE is None:
        _GATE = asyncio.Semaphore(AT_ONCE)
    made = ModelLessonAdapter()
    made.gate = _GATE
    return made


def start(security, kid_id, upload_id, problem_id, *, make=None):
    """Ask for one problem's key in the background. Returns the task, or None when early keys are off."""
    if make is None and not wanted():
        return None
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        return None   # nothing to run it beside
    # The upload's own model calls count toward the family's daily allowance. The key is lesson work, which never has,
    # so it runs outside the upload's family scope (backend/usage.py).
    from backend import usage
    scope = contextvars.copy_context()
    scope.run(usage._family.set, None)
    task = loop.create_task(work(security, kid_id, upload_id, problem_id, make=make or adapter), context=scope)
    _TASKS.add(task)
    task.add_done_callback(_TASKS.discard)
    return task


async def work(security, kid_id, upload_id, problem_id, *, make=adapter):
    from . import findings, library
    from .config import PROMPT_VERSION
    try:
        settings = LessonSettings.from_env()
        with security.db.transaction() as conn:
            row = conn.execute('SELECT * FROM homework_problems WHERE id=? AND kid_id=? AND upload_id=?', (problem_id, kid_id, upload_id)).fetchone()
            if not row or row['lesson_key_json']:
                return
            family = conn.execute('SELECT account_id FROM kid_profiles WHERE id=?', (kid_id,)).fetchone()['account_id']
            if library.left_today(conn, family, security.clock.now()) == 0:
                return   # today's lessons are used up: no lesson will use this key today, and one kept for tomorrow asks for its own
            private = findings.private_values(conn, kid_id)
            item = findings.item_from_row(conn, row, 1, private, settings.subjects)
            if not item or not item['ask']:
                return
            conn.execute('UPDATE homework_problems SET lesson_key_json=? WHERE id=?', (json.dumps({'pending': security.clock.now()}), problem_id))
        request = findings.key_request({'items': [item], 'private': private})
        model = make()
        key = await model.key(request)
        entries = [entry.model_dump() if hasattr(entry, 'model_dump') else dict(entry) for entry in (getattr(key, 'items', None) or [])]
        entry = next((e for e in entries if e.get('id') == problem_id), None)
        with security.db.transaction() as conn:
            conn.execute('UPDATE homework_problems SET lesson_key_json=? WHERE id=?',
                         (json.dumps({'item': entry, 'model': getattr(model, 'model', ''), 'prompt': PROMPT_VERSION, 'at': security.clock.now()}) if entry else None, problem_id))
        _log(problem=problem_id[:8], ok=bool(entry))
    except Exception as error:   # never the upload's problem, and never its text in the log
        try:
            with security.db.transaction() as conn:
                conn.execute("UPDATE homework_problems SET lesson_key_json=NULL WHERE id=? AND lesson_key_json LIKE '{\"pending\"%'", (problem_id,))
        except Exception:
            pass
        _log(problem=str(problem_id)[:8], ok=False, error=type(error).__name__)
