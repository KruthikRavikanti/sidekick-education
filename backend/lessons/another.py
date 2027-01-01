"""One step of a lesson, seen another way, for a child who does not get it the first way.

The button is on every step a child has to get right. Nothing is written ahead: the first version is meant to be good enough that
most children never press it. When one does, the step is explained once more in a different KIND of way, which is not the same thing in
other words:

    picture   the lesson works on written lines: show why the step works with one plain picture
    written   the lesson works on a picture: show the same step the way it is written on paper
    smaller   the same step with tiny numbers
    method    a different way to get the same answer, said to be one ("Here is another way to get the same answer")

The explanation is a tiny lesson: one part, a few spoken lines, one piece, no turn. It goes through the same checks as a lesson (facts
worked out again, robot, second reader, voice) and plays in the same locked frame, laid over the lesson, which stays where it was.
It never gives the answer to the step away, it never counts as a miss, and a step that was explained once is not written again.
Each tap is kept with the skill and the picture on the board, so a picture that often needs another way can be fixed at the source.
"""
import asyncio
import hmac
import json
import re
import secrets
import tempfile
from pathlib import Path

from backend.accounts.security import AccountError
from backend.gap.config import CONFIG
from backend.provider import ExtractionError

from . import level, library, method
from .config import LessonSettings, model_configured
from .engine import checks, intake
from .engine.kit import catalog, coverage
from .frame import FRAME_VERSION, build_document, frame_headers, kit_bundle
from .robot import RobotUnavailable, failures, play

LEASE_SECONDS = 4 * 60
TRIES = 3          # times the writer may try one explanation before the child is told there is none
ATTEMPTS = 2       # times the whole thing may be started again after a service was away
PER_DAY = 12       # new explanations a family can have made in a day; ones already made are free
WRITTEN = frozenset({'simplify', 'write', 'column', 'partials', 'longdiv', 'equation', 'formula', 'distribute', 'proportion', 'liketerms', 'repeatfrac', 'percentchange'})
ASK = {
    'picture': 'Show why this step works with one plain picture, for a child who did not get it from the written lines. Keep a written line beside it only if it helps.',
    'written': 'Show this step the way it is written down on paper, one line under the other, for a child who did not get it from the picture.',
    'smaller': 'Do exactly this step with tiny numbers a child can count, one move at a time on the board, then say that theirs works just the same. The piece they were looking at is fine here, with the tiny numbers on it.',
    'method': 'Show a different way to get the same answer. Open with "Here is another way to get the same answer." Show it on a problem like theirs with smaller numbers.',
}
# A step that asks the child to choose (which sign, which number, which one first) and not to work out a number needs its "why" shown.
CHOICE = {
    'picture': 'On this step the child chooses, and does not work out a number. Take a tiny problem with the same signs as theirs (for × beside +: 2 + 3 × 4), write it with "write", and show with one plain picture beside it why that choice is right: what the numbers mean when it goes first.',
    'written': 'On this step the child chooses, and does not work out a number. Take a tiny problem with the same signs as theirs, write it out, and say what to look for to choose, one thing at a time.',
    'smaller': 'On this step the child chooses, and does not work out a number. Take a tiny problem with the same signs in the same order as theirs, make this choice on it, and say why it goes first, with the board doing it. Then say that theirs works just the same. The piece they were looking at is fine here, with the tiny numbers on it.',
}
_LOCK = asyncio.Lock()


def _log(event, **fields):
    print('lesson another ' + event + ' ' + ' '.join(f'{key}={value}' for key, value in fields.items()), flush=True)


def available(settings=None):
    """Whether the button is shown at all: only where a new explanation can be made."""
    settings = settings or LessonSettings.from_env()
    return bool(settings.enabled and settings.autobuild and model_configured())


# ------------------------------------------------------------------ which step, and which kind of explanation

def _main_piece(script, part):
    """What was on the board on this step: the piece the turn works on, else the last one put up before it."""
    up = {}
    for index, one in enumerate(script['parts'][:part + 1]):
        for kind, item, _ in checks._events(script, one):
            if kind == 'act' and item.get('op') == 'put':
                up[item.get('id')] = item.get('piece')
            elif kind == 'act' and item.get('op') == 'putaway':
                up.pop(item.get('id'), None)
            elif kind == 'act' and item.get('op') == 'wipe':
                up.clear()
            elif kind == 'turn' and index == part and checks._turn_piece(item) in up:
                return up[checks._turn_piece(item)], list(up.values())
    return (next(iter(up.values()), '') if up else ''), list(up.values())


def _chooses(turn):
    """Whether this step is a choice (which sign, which one first) and not a number to work out."""
    return turn.get('type') in ('tap', 'choose') and not _pictures(turn)


def find_step(script, part, ask):
    """(part, step, turn) for the turn the child is on. The lesson may have been polished since the child opened it, so the words on the
    card decide and the number of the part only says where to look first."""
    places = [(p, s, step['turn']) for p, one in enumerate(script.get('parts') or []) for s, step in enumerate(one.get('steps') or []) if 'turn' in step and not step['turn'].get('alone')]
    same = [place for place in places if str(place[2].get('ask') or '')[:200] == ask]
    return next((place for place in same if place[0] == part), same[0] if same else None)


def kinds_for(script, part, step, skill_id):
    """The kinds of explanation for this step, in the order they are offered: the other sort of picture first, then tiny numbers, then another method."""
    main, _ = _main_piece(script, part)
    way, turn = (script.get('way') or {}).get('id') or '', script['parts'][part]['steps'][step].get('turn') or {}
    # Another method has its own steps, so it can't help with choosing what comes next in this one.
    return ['picture' if main in WRITTEN else 'written', 'smaller'] + (['method'] if not _chooses(turn) and method.another(way, skill_id) else [])


# ------------------------------------------------------------------ what a child's page asks for

def _made_today(conn, account_id, now):
    rows = conn.execute('SELECT a.created_at FROM lesson_another a JOIN kid_profiles k ON k.id=a.kid_id WHERE k.account_id=? AND a.created_at>=?', (account_id, now - 26 * 3600)).fetchall()
    return sum(1 for row in rows if CONFIG.date(row['created_at']) == CONFIG.date(now))


def _view(row, now):
    state = 'making' if row['status'] in {'queued', 'running'} else 'ready' if row['status'] == 'ready' else 'none'
    return dict(id=row['id'], state=state, messageToken=row['message_token'] if state == 'ready' else None, frameVersion=FRAME_VERSION)


NONE = dict(id=None, state='none', messageToken=None, frameVersion=FRAME_VERSION)


def ask(security, kid_id, lesson_id, body, active):
    """The child tapped "Show me another way". Returns (what the page shows, whether something has to be made)."""
    from .service import _owned
    with security.db.transaction() as conn:
        lesson = _owned(conn, security, kid_id, lesson_id, active)
        if not hmac.compare_digest(lesson['message_token'], body.token):
            raise AccountError('invalid_request', 'Check the information and try again.', 400)
        script, now = library.decode(lesson['lesson_json'], {}) or {}, security.clock.now()
        place = find_step(script, body.part, body.ask)
        if not place:
            return dict(NONE), False
        part, step, _ = place
        piece, _ = _main_piece(script, part)
        conn.execute('INSERT INTO lesson_another_taps VALUES (?,?,?,?,?,?,?,?,?)', (library.uid(), lesson_id, kid_id, part, step, lesson['subskill_id'], piece or body.piece or '', (script.get('way') or {}).get('id') or '', now))
        kinds = kinds_for(script, part, step, lesson['subskill_id'])
        rows = {row['kind']: row for row in conn.execute('SELECT * FROM lesson_another WHERE lesson_id=? AND part=? AND step=?', (lesson_id, part, step)).fetchall()}
        # The next kind this child has not watched on this step. One that could not be made is passed over, unless a service was away.
        again = lambda row: row['attempts'] < ATTEMPTS and (library.decode(row['outcome_json'], {}) or {}).get('away')
        kinds = [kind for kind in kinds if kind not in rows or rows[kind]['status'] != 'failed' or again(rows[kind])]
        order = kinds[body.seen % len(kinds):] + kinds[:body.seen % len(kinds)] if kinds else []
        for kind in order:
            row = rows.get(kind)
            if row is not None:
                if row['status'] == 'failed':
                    if not available():
                        continue
                    conn.execute("UPDATE lesson_another SET status='queued',updated_at=? WHERE id=?", (now, row['id']))
                    return _view(conn.execute('SELECT * FROM lesson_another WHERE id=?', (row['id'],)).fetchone(), now), True
                return _view(row, now), row['status'] == 'queued' or (row['status'] == 'running' and (row['lease_until'] or 0) < now)
            if not available() or _made_today(conn, active.account_id, now) >= PER_DAY:
                continue
            another_id = library.uid()
            conn.execute("INSERT INTO lesson_another(id,lesson_id,kid_id,part,step,kind,status,message_token,created_at,updated_at) VALUES (?,?,?,?,?,?,'queued',?,?,?)",
                         (another_id, lesson_id, kid_id, part, step, kind, secrets.token_urlsafe(24), now, now))
            return _view(conn.execute('SELECT * FROM lesson_another WHERE id=?', (another_id,)).fetchone(), now), True
        return dict(NONE), False


def _owned_another(conn, security, kid_id, lesson_id, another_id, active):
    from .service import _owned
    _owned(conn, security, kid_id, lesson_id, active)
    row = conn.execute('SELECT * FROM lesson_another WHERE id=? AND lesson_id=? AND kid_id=?', (another_id, lesson_id, kid_id)).fetchone()
    if not row:
        raise AccountError('not_found', 'That was not found.', 404)
    return row


def view(security, kid_id, lesson_id, another_id, active):
    with security.db.transaction() as conn:
        return _view(_owned_another(conn, security, kid_id, lesson_id, another_id, active), security.clock.now())


def frame(security, kid_id, lesson_id, another_id, active):
    with security.db.transaction() as conn:
        row = _owned_another(conn, security, kid_id, lesson_id, another_id, active)
        if row['status'] != 'ready':
            raise AccountError('not_found', 'That is not ready yet.', 404)
        sound = {clip['clip']: bytes(clip['mp3']) for clip in conn.execute('SELECT clip,mp3 FROM lesson_another_audio WHERE another_id=?', (another_id,))}
    html, nonce = build_document(library.decode(row['script_json']), row['kit_js'], sound, token=row['message_token'], next_label='Back to my step')
    return html, frame_headers(nonce)


def tally(conn, limit=12):
    """Which pictures children ask to see another way most, for the people running Sidekick. Counts only: no child and no page."""
    return [dict(piece=row['piece'], skill=row['subskill_id'], taps=row['taps'], lessons=row['lessons']) for row in conn.execute(
        'SELECT piece,subskill_id,COUNT(*) AS taps,COUNT(DISTINCT lesson_id) AS lessons FROM lesson_another_taps GROUP BY piece,subskill_id ORDER BY taps DESC,piece LIMIT ?', (limit,))]


# ------------------------------------------------------------------ making one

def task_for(script, lesson, row, grade):
    """What the writer is told: the problem, the step the child is on, what they have seen, and the kind of explanation wanted. Nothing about the child but the grade."""
    turn = script['parts'][row['part']]['steps'][row['step']]['turn']
    skill = intake.skill_rows().get(lesson['subskill_id']) or {}
    source, clips = script.get('source') or {}, script.get('clips') or {}
    said = lambda clip: ' '.join(sentence['t'] for sentence in (clips.get(clip) or {}).get('s') or [])
    main, board = _main_piece(script, row['part'])
    heard = []
    for kind, item, _ in checks._events(script, script['parts'][row['part']]):
        if kind == 'turn' and item is turn:
            break   # what comes after the turn gives its answer away
        if kind == 'say':
            heard.append(item)
    way = (script.get('way') or {}).get('id') or ''
    other = method.another(way, lesson['subskill_id']) if row['kind'] == 'method' else method._as_way(way, 'usual') if method.card(way) else None
    options = [option.get('t') for option in turn.get('options') or []]
    right = turn.get('right') if turn.get('type') in ('number', 'word') else next((option.get('t') for option in turn.get('options') or [] if option.get('id') == turn.get('right')), None)
    return {
        'wanted': row['kind'], 'do_this': CHOICE.get(row['kind'], ASK[row['kind']]) if _chooses(turn) else ASK[row['kind']],
        'problem': source.get('problem') or '', 'finding': source.get('find') or '', 'plan': script.get('steps') or [],
        'step_the_child_is_on': {key: value for key, value in {'card': turn.get('ask'), 'choices': options, 'hint_they_had': said(turn.get('hint')), 'after_a_miss_they_heard': said(turn.get('not_yet'))}.items() if value},
        'answer_to_this_step_never_to_be_given_away': right if isinstance(right, (str, int, float)) else None,
        'already_said': heard[:12], 'already_on_the_board': board, 'did_not_help': main,
        'way': other, 'skill': {'name': skill.get('skill'), 'step': skill.get('subskill'), 'subject': skill.get('subject')},
        'level': level.level(grade, skill.get('grade')),
    }


# Plain pictures for one step of arithmetic, by what the step does: fractions first, then decimals, then whole numbers.
_PICTURES = {('×', '/'): ['fracarea', 'bars'], ('÷', '/'): ['fracdivide', 'bars'], ('+', '/'): ['bars', 'fracadd', 'fractionwall'], ('−', '/'): ['bars', 'fracadd', 'fractionwall'], ('', '/'): ['fracscale', 'fractionwall', 'bars'],
             ('×', '.'): ['hundredths', 'areamodel'], ('÷', '.'): ['hundredths', 'numberline'], ('+', '.'): ['hundredths', 'pvchart'], ('−', '.'): ['hundredths', 'pvchart'],
             ('×', ''): ['grid', 'groups', 'areamodel'], ('÷', ''): ['share', 'groups'], ('+', ''): ['blocks', 'numberline'], ('−', ''): ['blocks', 'numberline']}


def _pictures(turn):
    """The pictures that fit what this very step works out ("2/7 × 1/5"), not the whole problem. Empty when the step is not plain arithmetic."""
    step = re.split('[=≈]', str(turn.get('proof') or turn.get('ask') or ''))[0].replace('*', '×').replace(' - ', ' − ')
    if not re.search(r'\d', step) or re.search(r'[A-Za-z]{3,}', step):
        return []
    sign = next((mark for mark in '×÷+−' if mark in step), '')
    return _PICTURES.get((sign, '/' if re.search(r'\d/\d', step) else '.' if re.search(r'\d\.\d', step) else ''), [])


def pieces_for(script, lesson, row):
    """The pieces offered, the fitting ones first and never the one that did not help."""
    turn = script['parts'][row['part']]['steps'][row['step']]['turn']
    skill = intake.skill_rows().get(lesson['subskill_id']) or {}
    main, board = _main_piece(script, row['part'])
    ready = list(coverage.suggest(skill)[0]) if skill else []
    way = (script.get('way') or {}).get('id') or ''
    cards = method.pieces({'id': way}) + (method.pieces(method.another(way, lesson['subskill_id']) or {}) if row['kind'] == 'method' else [])
    fitting = _pictures(turn) if row['kind'] != 'method' else []
    if row['kind'] != 'method' and _chooses(turn) and re.search('[×÷]', str((script.get('source') or {}).get('problem') or '')):
        fitting = ['groups', 'grid']   # equal groups show why times goes before plus
    names = list(dict.fromkeys([*fitting, *cards, *ready]))
    if row['kind'] == 'picture':
        names = [name for name in names if name not in WRITTEN][:5] + ['write']
    elif row['kind'] == 'written':
        names = ['simplify'] + [name for name in names if name in WRITTEN] + ['write']
    elif main in WRITTEN and row['kind'] == 'smaller':
        names = [main] + names   # the same lines with tiny numbers show the move best
    return [name for name in dict.fromkeys(names) if (name != main or row['kind'] == 'smaller') and catalog.PIECES.get(name, {}).get('status') == 'ready'][:6], ([] if row['kind'] in ('smaller', 'method') else [main])


def prepare(script, row):
    """The writer's script in the one form this is played in: a single part, marked as another way, with a title of ours."""
    parts = script.get('parts') if isinstance(script, dict) else None
    if not isinstance(parts, list) or not parts or not isinstance(parts[0], dict) or not isinstance(parts[0].get('steps'), list):
        return None
    return {'id': row['id'], 'another': row['kind'], 'title': 'Another way to see it', 'sub': '', 'facts': [str(fact) for fact in script.get('facts') or [] if isinstance(fact, (str, int, float))],
            'parts': [{'name': 'Another way', 'kid': False, 'steps': parts[0]['steps']}] + [{'name': 'More', 'kid': False, 'steps': [], **part} for part in parts[1:] if isinstance(part, dict)]}


def check(script, turn, avoid, told):
    """(lesson, problems): the same rules as a lesson, plus the ones of this small kind (checks.another_errors)."""
    try:
        lesson = checks.normalise(script)
        errors = checks.validate(lesson)[0] + checks.another_errors(lesson, turn, avoid) + checks.shown_errors(lesson) + checks.level_errors(lesson, told.get('level')) + checks.way_errors(lesson, None)
    except Exception as error:
        return None, [f'the script is not in the shape the instructions show ({type(error).__name__}: {str(error)[:160]})']
    return (lesson if not errors else None), [str(item)[:400] for item in errors][:14]


def _robot(lesson, bundle, shots_dir=None):
    html, nonce = build_document(lesson, bundle, next_label='Back to my step')
    return play(html, nonce, shots_dir=shots_dir, modes=('right', 'phone'))


async def make(script, lesson, row, grade, adapter, voice, *, robot=None, review=True):
    """Write, check, play, read and voice one explanation. Returns (lesson or None, bundle, audio, history)."""
    from .voice import VoiceError, listen_back, voice_lesson
    told = task_for(script, lesson, row, grade)
    names, avoid = pieces_for(script, lesson, row)
    turn = script['parts'][row['part']]['steps'][row['step']]['turn']
    kit = catalog.kit_md(names, told['skill'].get('subject'), rest=False)
    history, last, problems = [], None, []
    for attempt in range(1, TRIES + 1):
        answer = await adapter.another(told, kit, last, problems)
        made = prepare(answer, row)
        if made is None:
            last, problems = answer, ['return one JSON object with "facts" and one part with "steps"']
            history.append({'stage': 'shape', 'problems': problems})
            continue
        small, problems = check(made, turn, avoid, told)
        if problems:
            last = answer
            history.append({'stage': 'checks', 'problems': problems})
            continue
        checks.silent_timing(small)
        bundle = kit_bundle(small)
        with tempfile.TemporaryDirectory(prefix='sidekick-another-') as folder:
            report = await asyncio.to_thread(robot or _robot, small, bundle, shots_dir=folder if review else None)
            if not report.get('passed'):
                last, problems = answer, failures(report)
                history.append({'stage': 'robot', 'problems': problems[:10]})
                continue
            pictures = [file.read_bytes() for file in sorted(Path(folder).glob('*end.png'))[:2]]
        # The voice and the second reader work at the same time: most of these pass, and a child is waiting.
        async def sound():
            try:
                audio = await voice_lesson(small, voice)
                if audio:
                    off = await listen_back(small, audio, voice)
                    if off:
                        audio.update(await voice_lesson(small, voice, only={clip for clip, _, _ in off}))
                        if await listen_back(small, {clip: audio[clip] for clip, _, _ in off}, voice):
                            raise VoiceError('voice_unavailable', 'a line kept coming back as other words')
                return audio
            except VoiceError as error:
                history.append({'stage': 'voice', 'problems': [f'{error.code}: {error.detail}'.rstrip(': ')]})
                return None
        voicing = asyncio.ensure_future(sound())
        verdict = await adapter.review_another(told, answer, pictures) if review else None
        if verdict is not None and attempt == TRIES:
            # It is true, kind and keeps the answer to itself, and a child is waiting: whether it could help even more no longer holds it back.
            verdict = verdict.model_copy(update={'notes': [note for note in verdict.notes if note.question != 2]})
        stops = verdict.must_fix() if verdict is not None else []
        if stops:
            voicing.cancel()
            await asyncio.gather(voicing, return_exceptions=True)
            last, problems = answer, ['must fix: ' + item for item in stops]
            history.append({'stage': 'review', 'problems': problems})
            continue
        audio = await voicing
        if not audio:   # no voice today: the words on the screen carry it, and the child is not sent away
            checks.silent_timing(small)
            audio = {}
        return small, bundle, audio, history
    return None, None, None, history


def _next_kind(db, script, lesson, row):
    """The next kind of explanation nobody has asked for on this step yet, or None."""
    with db.transaction() as conn:
        had = {one['kind'] for one in conn.execute('SELECT kind FROM lesson_another WHERE lesson_id=? AND part=? AND step=?', (row['lesson_id'], row['part'], row['step']))}
    return next((kind for kind in kinds_for(script, row['part'], row['step'], lesson['subskill_id']) if kind not in had), None)


def _claim(conn, now):
    row = conn.execute("SELECT * FROM lesson_another WHERE status='queued' OR (status='running' AND COALESCE(lease_until,0)<?) ORDER BY created_at,id LIMIT 1", (now,)).fetchone()
    if row is None:
        return None
    if row['attempts'] >= ATTEMPTS:
        conn.execute("UPDATE lesson_another SET status='failed',outcome_json=?,lease_until=NULL,updated_at=? WHERE id=?", (library.encode({'code': 'interrupted'}), now, row['id']))
        return _claim(conn, now)
    conn.execute("UPDATE lesson_another SET status='running',attempts=attempts+1,lease_until=?,updated_at=? WHERE id=?", (now + LEASE_SECONDS, now, row['id']))
    return row


def busy():
    return _LOCK.locked()


async def drain(db, clock, adapter=None, voice=None, robot=None, limit=6):
    """Make what children are waiting for. It has its own line, so nobody waits behind a whole lesson that is being built."""
    if _LOCK.locked():
        return 0
    done, settings = 0, LessonSettings.from_env()
    async with _LOCK:
        while done < limit:
            with db.transaction() as conn:
                row = _claim(conn, clock.now())
                lesson = conn.execute('SELECT * FROM lessons WHERE id=?', (row['lesson_id'],)).fetchone() if row else None
                kid = conn.execute('SELECT grade FROM kid_profiles WHERE id=?', (row['kid_id'],)).fetchone() if row else None
            if not row:
                break
            done += 1
            kinds = [row['kind']]
            outcome, small, bundle, audio, history = {'code': 'not_verified'}, None, None, None, []
            try:
                if adapter is None:
                    from .writer import ModelLessonAdapter
                    adapter = ModelLessonAdapter(settings)
                if voice is None:
                    from .voice import make_voice
                    voice = make_voice(settings)
                script = library.decode(lesson['lesson_json'])
                small, bundle, audio, history = await make(script, lesson, row, kid['grade'] if kid else '', adapter, voice, robot=robot, review=settings.review)
                if small is None and (other := _next_kind(db, script, lesson, row)):
                    # A child is waiting. When one kind can't be made well, they get the next one and not a "sorry".
                    kinds.append(other)
                    small, bundle, audio, more = await make(script, lesson, {**dict(row), 'kind': other}, kid['grade'] if kid else '', adapter, voice, robot=robot, review=settings.review)
                    history += more
            except ExtractionError as error:
                outcome = {'code': error.code, 'away': True}
            except RobotUnavailable:
                outcome = {'code': 'robot_unavailable', 'away': True}
            except Exception as error:   # never the server's problem, and its text is never logged
                from .jobs import where
                outcome = {'code': 'processing_failed', 'kind': type(error).__name__, 'at': where(error)}
            with db.transaction() as conn:
                now = clock.now()
                if conn.execute('SELECT 1 FROM lesson_another WHERE id=?', (row['id'],)).fetchone() is None:
                    continue   # the page was deleted meanwhile
                if len(kinds) > 1:
                    # The first kind is kept as one that could not be made, so it is passed over from now on.
                    if conn.execute('SELECT 1 FROM lesson_another WHERE lesson_id=? AND part=? AND step=? AND kind=?', (row['lesson_id'], row['part'], row['step'], kinds[1])).fetchone() is None:
                        conn.execute('UPDATE lesson_another SET kind=? WHERE id=?', (kinds[1], row['id']))
                        conn.execute("INSERT INTO lesson_another(id,lesson_id,kid_id,part,step,kind,status,message_token,outcome_json,attempts,created_at,updated_at) VALUES (?,?,?,?,?,?,'failed',?,?,?,?,?)",
                                     (library.uid(), row['lesson_id'], row['kid_id'], row['part'], row['step'], kinds[0], secrets.token_urlsafe(24), library.encode({'code': 'not_verified'}), ATTEMPTS, row['created_at'], now))
                if small is not None:
                    conn.execute("UPDATE lesson_another SET status='ready',script_json=?,kit_js=?,outcome_json=?,lease_until=NULL,updated_at=? WHERE id=?",
                                 (library.encode(small), bundle, library.encode({'code': 'built', 'tries': len(history) + 1}), now, row['id']))
                    conn.executemany('INSERT INTO lesson_another_audio VALUES (?,?,?)', [(row['id'], clip, data) for clip, data in (audio or {}).items()])
                else:
                    conn.execute("UPDATE lesson_another SET status='failed',outcome_json=?,lease_until=NULL,updated_at=? WHERE id=?", (library.encode({**outcome, 'history': history[-3:]}), now, row['id']))
            _log('made' if small is not None else 'none', id=row['id'][:8], kind='>'.join(kinds), seconds=round(now - row['updated_at']), stages=','.join(entry['stage'] for entry in history) or '-', **({'code': outcome['code']} if small is None else {}),
                 **({'kind_of_error': outcome['kind'], 'at': outcome['at']} if outcome.get('kind') else {}))
    return done
