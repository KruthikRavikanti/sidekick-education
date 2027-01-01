"""What a checked page leads to, started by the server itself, whoever sent the page in.

A child's results page asks for its lesson and its game while it is open. A grown-up who sends a page in never opens that
page, and a child can close it, so the server asks too, as soon as the answers are checked. It asks through the same two
doors the child's page uses (service.request_build, games.service.request_build): the same daily limits, at most one lesson
and one game for an upload, and nothing twice, however many times or from how many sides it is asked for.

The rest is what a family sees of it: a card on the child's home ("Your grown-up added a page") and a line under the page
on the parent's Work page ("Lesson ready for Alex").
"""
import asyncio
from dataclasses import dataclass

from backend.gap.service import authorize
from backend.processing import processing_mode

from . import earlykey, jobs, library, service
from .config import LessonSettings

ASK_AGAIN_SECONDS = 3   # how often to look again while an answer key that decides the game is still being worked out
SHOWN_DAYS = 7          # how long a page a grown-up added stays on the child's home
LOOK_SECONDS = 5 * 60   # how often a server without a separate worker looks for a lesson that waits to be made
FIRST_LOOK_SECONDS = 5  # and how soon after it starts
_TASKS = set()


def _log(**fields):
    print('after upload ' + ' '.join(f'{key}={value}' for key, value in fields.items()), flush=True)


@dataclass(frozen=True)
class _Child:
    """Stands in for a child's session when the server asks for something on their behalf."""
    account_id: str
    active_kid_profile_id: str
    mode: str = 'kid'


class _Server:
    """The app's security with no browser behind it. That the child belongs to this family is still checked every time."""
    def __init__(self, security):
        self._security = security

    def __getattr__(self, name):
        return getattr(self._security, name)

    def assert_active(self, conn, session, mode=None):
        self._security.owned_kid(conn, session.account_id, session.active_kid_profile_id)
        return {'mode': 'kid', 'active_kid_profile_id': session.active_kid_profile_id}


def builds_here(security):
    """Whether this server makes lessons and games itself, with no separate worker to do it. In development and in tests
    the child's page starts them, with the stand-ins of that run."""
    return processing_mode(security) != 'worker' and security.settings.app_env not in {'development', 'test'}


def _later(work):
    """Run this on the side. It is an extra: what goes wrong in it is logged as a label and stops nothing."""
    async def run():
        try:
            await work
        except Exception as error:   # its text is never logged
            _log(background='stopped', error=type(error).__name__)
    task = asyncio.get_running_loop().create_task(run())
    _TASKS.add(task)
    task.add_done_callback(_TASKS.discard)


def _build(security, drain):
    if builds_here(security):
        _later(drain(security.db, security.clock))


def close_games(security, starting=False):
    """Without a separate worker: close games whose building stopped halfway (a restart, say), so no child waits for one that
    is not coming. A game that is being built here right now, and those in line behind it, are left alone."""
    from backend.games import jobs as game_jobs, library as games
    if game_jobs.building():
        return
    with security.db.transaction() as conn:
        closed = games.close_abandoned(conn, security.clock.now(), starting)
    if closed:
        _log(games_closed=closed)


def release_lessons(security):
    """Lessons that were still being made when the server stopped. A server without a separate worker has nobody else who could
    be making them, so when it starts they are put back in line, and `tend` starts them again."""
    with security.db.transaction() as conn:
        stopped = library.release(conn)
    if stopped:
        _log(lessons_again=stopped)


async def tend(security):
    """Without a separate worker: make the lessons that wait, also when no child is there to ask (those a restart cut off, those
    kept for a new day and those an outage stopped), and close games that nobody is building any more."""
    wait = FIRST_LOOK_SECONDS
    while True:
        await asyncio.sleep(wait)
        wait = LOOK_SECONDS
        try:
            close_games(security)
            await jobs.drain(security.db, security.clock)
        except Exception as error:   # the next look may work
            _log(background='stopped', error=type(error).__name__)


def _family(conn, kid_id):
    row = conn.execute('SELECT account_id,first_name FROM kid_profiles WHERE id=?', (kid_id,)).fetchone()
    return (row['account_id'], row['first_name']) if row else (None, None)


def start(security, kid_id, upload_id):
    """Ask for this upload's lesson and game. Never raises: they are extras, and the page itself is already kept."""
    security = getattr(security, 'security', security)   # the worker's leased database is only for reading the page
    try:
        with security.db.transaction() as conn:
            account_id, _ = _family(conn, kid_id)
            upload = conn.execute('SELECT state FROM homework_uploads WHERE id=? AND kid_id=?', (upload_id, kid_id)).fetchone()
            if not account_id or not upload or upload['state'] != 'completed':
                return
            lesson = service.ask_for_lesson(conn, kid_id, upload_id, account_id, security.clock.now())
        if lesson['kick']:
            _build(security, jobs.drain)
        if lesson['queued'] or lesson.get('reason') == 'daily_limit':
            _log(upload=upload_id[:8], lesson='queued' if lesson['queued'] else 'tomorrow')
    except Exception as error:   # its text is never logged
        _log(upload=str(upload_id)[:8], lesson='not_asked', error=type(error).__name__)
    try:
        # In development and in tests nothing here would build a queued game: the child's page asks then.
        if processing_mode(security) != 'worker' and not builds_here(security):
            return
        with security.db.transaction() as conn:
            account_id, _ = _family(conn, kid_id)
        child = _Child(account_id, kid_id)
        if _ask_for_game(security, child, upload_id):
            _later(_ask_again(security, child, upload_id))
    except Exception as error:
        _log(upload=str(upload_id)[:8], game='not_asked', error=type(error).__name__)


def _ask_for_game(security, child, upload_id):
    """Ask for the upload's game the way the child's page does. Returns True when it is too early to say which skill it is for."""
    from backend.games import service as games
    server = _Server(security)
    card = games.suggestion(server, child.active_kid_profile_id, upload_id, child)
    if card.get('reason') == 'analysis_pending':
        return True
    if card.get('canRequest'):
        asked = games.request_build(server, child.active_kid_profile_id, upload_id, child)
        if asked['queued']:
            from backend.games import jobs as game_jobs
            _build(security, game_jobs.drain)
        _log(upload=upload_id[:8], game=asked['state'])
    return False


async def _ask_again(security, child, upload_id):
    try:
        for _ in range(int(earlykey.PENDING_SECONDS / ASK_AGAIN_SECONDS) + 2):
            await asyncio.sleep(ASK_AGAIN_SECONDS)
            if not _ask_for_game(security, child, upload_id):
                return
    except Exception as error:
        _log(upload=upload_id[:8], game='not_asked', error=type(error).__name__)


# ------------------------------------------------------------------ what a family sees

def _lesson(conn, kid_id, account_id, upload_id, now):
    """Where this upload's lesson is: {state, id, title, watched}. The state is ready, making, tomorrow or none."""
    lesson = library.lesson_for(conn, kid_id, upload_id)
    if lesson:
        seen = conn.execute('SELECT 1 FROM lesson_views WHERE lesson_id=? AND kid_id=?', (lesson['id'], kid_id)).fetchone()
        return dict(state='ready', id=lesson['id'], title=lesson['title'], watched=bool(seen))
    job, state = library.job_for(conn, upload_id, now), 'none'
    if job and job['status'] in {'queued', 'running'}:
        state = 'tomorrow' if library.is_waiting(job) and library.left_today(conn, account_id, now) == 0 else 'making'
    return dict(state=state, id=None, title=None, watched=False)


def _game(security, child, upload_id):
    """Where this upload's game is: {state, title, played}. The state is ready, making or none."""
    from backend.games import service as games
    try:
        card = games.suggestion(_Server(security), child.active_kid_profile_id, upload_id, child)
    except Exception as error:   # the game is an extra here: the rest is shown without it
        _log(upload=str(upload_id)[:8], game='not_read', error=type(error).__name__)
        return dict(state='none', title=None, played=False)
    with security.db.transaction() as conn:
        # Played means the game this page has now: one on an earlier skill may have come first (backend/gap/foundation.py).
        skill = (card.get('targetSkill') or {}).get('id')
        played = conn.execute("SELECT 1 FROM game_runs WHERE kid_id=? AND upload_id=? AND status='completed' AND (? IS NULL OR subskill_id=?)", (child.active_kid_profile_id, upload_id, skill, skill)).fetchone()
    ready = card['state'] == 'ready' and card.get('game')
    return dict(state='ready' if ready else 'making' if card['state'] == 'building' else 'none', title=card['game']['title'] if ready else None, played=bool(played))


def made(security, kid_id, upload_id, active):
    """For a parent: what was made from one of the child's pages, and whether the child has been to it."""
    settings = LessonSettings.from_env()
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'parent')
        upload = service._owned_upload(conn, kid_id, upload_id)
        account_id, name = _family(conn, kid_id)
        lesson = _lesson(conn, kid_id, account_id, upload_id, security.clock.now())
        if not settings.enabled and lesson['state'] != 'ready':
            lesson['state'] = 'none'
    done = upload['state'] == 'completed'
    return dict(name=name, lesson=lesson, game=_game(security, _Child(account_id, kid_id), upload_id) if done else dict(state='none', title=None, played=False))


def _added_page(conn, kid_id, now):
    """The newest page a grown-up added for this child in the last days, unless it could not be read."""
    return conn.execute("""SELECT id,state FROM homework_uploads WHERE kid_id=? AND sent_by='parent' AND state!='failed' AND stage!='deleting' AND created_at>=?
        ORDER BY created_at DESC,id LIMIT 1""", (kid_id, now - SHOWN_DAYS * 24 * 3600)).fetchone()


OWN_PAGE_SECONDS = 3600   # how long after it was read the child's home still leads to a page they sent in themselves


def own_page(security, kid_id, active):
    """For the child's home: the newest page they sent in themselves, while it is being read and for an hour after. A child who
    leaves the reading screen has no other way back to it."""
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'kid')
        row = conn.execute("""SELECT id,state,updated_at FROM homework_uploads WHERE kid_id=? AND COALESCE(sent_by,'kid')='kid' AND stage!='deleting'
            ORDER BY created_at DESC,id LIMIT 1""", (kid_id,)).fetchone()
    if not row or row['state'] == 'failed' or row['updated_at'] < security.clock.now() - OWN_PAGE_SECONDS:
        return dict(page=None)
    return dict(page=dict(uploadId=row['id'], state='ready' if row['state'] == 'completed' else 'reading'))


def lesson_on_card(conn, kid_id, now):
    """The lesson the "Your grown-up added a page" card is offering, so the rest of the child's home does not offer it twice."""
    upload = _added_page(conn, kid_id, now)
    lesson = library.lesson_for(conn, kid_id, upload['id']) if upload else None
    seen = lesson and conn.execute('SELECT 1 FROM lesson_views WHERE lesson_id=? AND kid_id=?', (lesson['id'], kid_id)).fetchone()
    return lesson['id'] if lesson and not seen else None


def added(security, kid_id, active):
    """For the child's home: the page a grown-up added, while there is something in it for them to do or on its way."""
    now = security.clock.now()
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'kid')
        upload, enabled = _added_page(conn, kid_id, now), LessonSettings.from_env().enabled
        if not upload:
            return dict(page=None)
        lesson = _lesson(conn, kid_id, active.account_id, upload['id'], now) if enabled else dict(state='none', id=None, title=None, watched=False)
    reading = upload['state'] != 'completed'
    game = dict(state='none', title=None, played=False) if reading else _game(security, _Child(active.account_id, kid_id), upload['id'])
    lesson_waits, game_waits = lesson['state'] == 'ready' and not lesson['watched'], game['state'] == 'ready' and not game['played']
    if lesson_waits:
        state = 'lesson'
    elif game_waits:
        state = 'game'
    elif reading or 'making' in {lesson['state'], game['state']}:
        state = 'making'
    elif lesson['state'] == 'tomorrow':
        state = 'tomorrow'
    else:
        return dict(page=None)
    return dict(page=dict(uploadId=upload['id'], state=state, lesson=dict(id=lesson['id'], title=lesson['title']) if lesson_waits else None))
