"""Stored lessons and their build jobs. One lesson per upload or finished set of practice puzzles, kept with everything it needs to play again
exactly as it was checked: its script, its own copy of the kit pieces it uses, and its recorded voice."""
import json
import secrets
import uuid

from backend.gap.config import CONFIG

from .config import PROMPT_VERSION, LessonSettings
from .frame import FRAME_VERSION

JOB_LEASE_SECONDS = 20 * 60   # a build that needs a new kit piece can take ten minutes; past this it is taken as stuck
RETRY_SECONDS = 10 * 60     # after the model, the voice or the robot could not be reached at all
MAX_ATTEMPTS = 3
TRIES_PER_LESSON = 2   # builds a family may start in a day for each lesson it may get, so pages that never work out cannot run up a bill
WAITS = {'code': 'daily_limit'}   # on a queued build: today's lessons are used up, and this one is made as soon as a new day starts
# What may be tried again. Anything else is a decision about the lesson itself, and trying again would most likely end the same way.
OUTAGES = {'provider_timeout', 'provider_unavailable', 'robot_unavailable', 'voice_unavailable', 'listener_unavailable'}
TRANSIENT = OUTAGES | {'processing_failed', 'interrupted'}
# After an outage the server tries again by itself: how long it waits after the first try and after the second, and for how long
# it goes on. The second wait is long, so that an outage of an hour or two does not use up every try.
OWN_RETRY_SECONDS = (RETRY_SECONDS, 2 * 3600)
OWN_RETRY_DAY = 24 * 3600


def uid():
    return uuid.uuid4().hex


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def decode(value, default=None):
    try:
        return json.loads(value) if value else default
    except (TypeError, ValueError):
        return default


def _source(upload_id, practice_test_id):
    """The column a lesson or its build is looked up by, and the id: an upload, or a finished set of practice puzzles."""
    if (upload_id is None) == (practice_test_id is None):
        raise ValueError('A lesson comes from an upload or from practice puzzles, never both')
    return ('upload_id', upload_id) if practice_test_id is None else ('practice_test_id', practice_test_id)


def lesson_for(conn, kid_id, upload_id, practice_test_id=None):
    """The lesson made from this upload (or practice set), or None."""
    column, value = _source(upload_id, practice_test_id)
    return conn.execute(f'SELECT * FROM lessons WHERE kid_id=? AND {column}=? ORDER BY created_at DESC, id LIMIT 1', (kid_id, value)).fetchone()


def recent(conn, kid_id, limit=3):
    """The last lessons made for this child, newest first: the skill, the main picture and the shape. Names from our own kit only."""
    def picture(script):
        for part in script.get('parts') or []:
            for step in part.get('steps') or []:
                for action in step.get('do') or []:
                    if isinstance(action, dict) and action.get('op') == 'put' and action.get('piece') not in ('write', 'column'):
                        return action.get('piece')
        return next((action['piece'] for clip in (script.get('clips') or {}).values() for said in clip.get('s') or [] for action in said.get('do') or []
                     if isinstance(action, dict) and action.get('op') == 'put' and action.get('piece') not in ('write', 'column')), None)
    out = []
    for row in conn.execute('SELECT subskill_id,lesson_json FROM lessons WHERE kid_id=? ORDER BY created_at DESC,id LIMIT ?', (kid_id, limit)).fetchall():
        script = decode(row['lesson_json'], {}) or {}
        out.append({'skill': row['subskill_id'], 'picture': picture(script), **({'shape': script['shape']} if script.get('shape') else {})})
    return out


def owned_lesson(conn, kid_id, lesson_id):
    return conn.execute('SELECT * FROM lessons WHERE id=? AND kid_id=?', (lesson_id, kid_id)).fetchone()


def job_for(conn, upload_id, now, practice_test_id=None):
    """This upload's (or practice set's) build job, or None. A build whose worker died is put back in line, a few times at most."""
    column, value = _source(upload_id, practice_test_id)
    row = conn.execute(f'SELECT * FROM lesson_jobs WHERE {column}=?', (value,)).fetchone()
    if row and row['status'] == 'running' and (row['lease_until'] or 0) < now:
        if row['attempts'] >= MAX_ATTEMPTS:
            conn.execute("UPDATE lesson_jobs SET status='failed',outcome_json=?,lease_until=NULL,updated_at=? WHERE id=?", (encode({'code': 'interrupted'}), now, row['id']))
        else:
            conn.execute("UPDATE lesson_jobs SET status='queued',lease_until=NULL,updated_at=? WHERE id=?", (now, row['id']))
        row = conn.execute('SELECT * FROM lesson_jobs WHERE id=?', (row['id'],)).fetchone()
    return row


def may_retry(job, now):
    """Whether a closed job may be queued again: only after something that was not about the lesson itself, and not straight away."""
    if not job or job['status'] != 'failed' or job['attempts'] >= MAX_ATTEMPTS:
        return False
    return (decode(job['outcome_json'], {}) or {}).get('code') in TRANSIENT and now - job['updated_at'] >= RETRY_SECONDS


def release(conn):
    """Take every build that is still marked as running as stopped, so the next look puts it back in line (`job_for`). For a server
    that makes lessons itself, when it starts: whatever was making them is gone. Returns how many there were."""
    return conn.execute("UPDATE lesson_jobs SET lease_until=NULL WHERE status='running'").rowcount


def _after_an_outage(conn, now):
    """Put builds that an outage stopped back in line, without anyone asking, under the family's limits for the day."""
    for job in conn.execute("SELECT * FROM lesson_jobs WHERE status='failed' AND created_at>=?", (now - OWN_RETRY_DAY,)).fetchall():
        if not may_retry(job, now) or decode(job['outcome_json'], {}).get('code') not in OUTAGES:
            continue
        if now - job['updated_at'] >= OWN_RETRY_SECONDS[min(job['attempts'], len(OWN_RETRY_SECONDS)) - 1] and _family_left(conn, job, now) != 0:
            conn.execute("UPDATE lesson_jobs SET status='queued',outcome_json=NULL,lease_until=NULL,updated_at=? WHERE id=?", (now, job['id']))


def _family_left(conn, job, now):
    family = conn.execute('SELECT account_id FROM kid_profiles WHERE id=?', (job['kid_id'],)).fetchone()['account_id']
    return left_today(conn, family, now, practice=job['practice_test_id'] is not None)


def is_waiting(job):
    """Whether this build is kept for the next day because the family's lessons for today are used up."""
    return bool(job) and job['status'] == 'queued' and job['outcome_json'] == encode(WAITS)


def hold(conn, kid_id, upload_id, now, practice_test_id=None):
    """Keep this upload's (or practice set's) lesson for the next day. A child has one lesson waiting at most, the latest one asked
    for, so a long evening of pages does not use up the next day too. Returns the job id, or None when it may not be built."""
    job = job_for(conn, upload_id, now, practice_test_id)
    if is_waiting(job):
        return job['id']
    if job and not may_retry(job, now):
        return None
    conn.execute("DELETE FROM lesson_jobs WHERE kid_id=? AND status='queued' AND outcome_json=? AND attempts=0", (kid_id, encode(WAITS)))
    conn.execute("UPDATE lesson_jobs SET status='failed',outcome_json=?,updated_at=? WHERE kid_id=? AND status='queued' AND outcome_json=?", (encode({'code': 'interrupted'}), now, kid_id, encode(WAITS)))
    job_id = enqueue(conn, kid_id, upload_id, now, practice_test_id)
    if job_id:
        conn.execute('UPDATE lesson_jobs SET outcome_json=? WHERE id=?', (encode(WAITS), job_id))
    return job_id


def enqueue(conn, kid_id, upload_id, now, practice_test_id=None):
    """Queue this upload's (or practice set's) lesson build. Returns the job id, or None when there is nothing to queue."""
    job = job_for(conn, upload_id, now, practice_test_id)
    if job is None:
        job_id = uid()
        conn.execute("INSERT INTO lesson_jobs(id,kid_id,upload_id,practice_test_id,status,attempts,created_at,updated_at) VALUES (?,?,?,?,'queued',0,?,?)", (job_id, kid_id, upload_id, practice_test_id, now, now))
        return job_id
    if may_retry(job, now):
        conn.execute("UPDATE lesson_jobs SET status='queued',outcome_json=NULL,lease_until=NULL,updated_at=? WHERE id=?", (now, job['id']))
        return job['id']
    return None


def record_none(conn, kid_id, upload_id, now, code):
    """Note that this upload gets no lesson, without building anything, so it is not asked about again."""
    if job_for(conn, upload_id, now) is None:
        conn.execute("INSERT INTO lesson_jobs(id,kid_id,upload_id,status,outcome_json,attempts,created_at,updated_at) VALUES (?,?,?,'none',?,0,?,?)",
                     (uid(), kid_id, upload_id, encode({'code': code, 'modelCalls': 0}), now, now))


def claim_next(conn, now):
    for stale in conn.execute("SELECT upload_id,practice_test_id FROM lesson_jobs WHERE status='running' AND COALESCE(lease_until,0)<?", (now,)).fetchall():
        job_for(conn, stale['upload_id'], now, stale['practice_test_id'])
    _after_an_outage(conn, now)
    for row in conn.execute("SELECT * FROM lesson_jobs WHERE status='queued' ORDER BY updated_at,id").fetchall():
        if is_waiting(row):
            if _family_left(conn, row, now) == 0:
                continue   # its day has not come yet
            conn.execute('UPDATE lesson_jobs SET outcome_json=NULL,created_at=? WHERE id=?', (now, row['id']))   # it counts on the day it is made
        conn.execute("UPDATE lesson_jobs SET status='running',attempts=attempts+1,lease_until=?,updated_at=? WHERE id=? AND status='queued'", (now + JOB_LEASE_SECONDS, now, row['id']))
        return row
    return None


def close_job(conn, job_id, now, status, *, lesson_id=None, outcome=None):
    conn.execute('UPDATE lesson_jobs SET status=?,lesson_id=?,outcome_json=?,lease_until=NULL,updated_at=? WHERE id=?',
                 (status, lesson_id, encode(outcome) if outcome else None, now, job_id))


def slim_report(report):
    return {'passed': bool((report or {}).get('passed')),
            'runs': [{'mode': str(run.get('mode'))[:20], 'turns': run.get('turns'), 'ms': run.get('ms')} for run in (report or {}).get('runs', []) if isinstance(run, dict)][:4],
            'checks': [{'name': str(c.get('name'))[:80], 'ok': bool(c.get('ok')), 'detail': str(c.get('detail') or '')[:300]} for c in (report or {}).get('checks', [])][:60]}


def save_lesson(conn, now, kid_id, upload_id, result, *, lesson_id, model, practice_test_id=None):
    """Store a lesson that passed every check, with its sound. Returns its id."""
    if not result.ok or not result.lesson or not result.bundle:
        raise ValueError('Only a lesson that passed every check can be stored')
    lesson, brief = result.lesson, result.brief or {}
    conn.execute('''INSERT INTO lessons(id,kid_id,upload_id,practice_test_id,problem_id,subskill_id,title,lesson_json,kit_js,frame_version,message_token,model,
        prompt_version,voice,report_json,review_json,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)''', (
        lesson_id, kid_id, upload_id, practice_test_id, str((brief.get('item') or {}).get('ref') or ''), str((brief.get('skill') or {}).get('subskill_id') or ''),
        str(lesson.get('title') or 'Your lesson')[:80], encode(lesson), result.bundle, FRAME_VERSION, secrets.token_urlsafe(24),
        str(model or 'unknown')[:120], PROMPT_VERSION, str(result.voice or '')[:60],
        encode({**slim_report(result.report), 'modelCalls': result.model_calls, 'robotRuns': result.robot_runs, 'notes': [str(note)[:300] for note in result.notes][:20]}),
        encode(result.review) if result.review is not None else None, now))
    conn.executemany('INSERT INTO lesson_audio VALUES (?,?,?)', [(lesson_id, clip, data) for clip, data in (result.audio or {}).items()])
    return lesson_id


def replace_lesson(conn, lesson_id, result, *, model):
    """Swap a lesson that went out before its polish for the polished one, which passed every check too. It keeps its
    id, its link and when it was made, so a child who has it open sees the new one next time they open it."""
    if not result.ok or not result.lesson or not result.bundle:
        raise ValueError('Only a lesson that passed every check can be stored')
    lesson = result.lesson
    conn.execute('UPDATE lessons SET title=?,lesson_json=?,kit_js=?,frame_version=?,model=?,voice=?,report_json=?,review_json=? WHERE id=?', (
        str(lesson.get('title') or 'Your lesson')[:80], encode(lesson), result.bundle, FRAME_VERSION, str(model or 'unknown')[:120], str(result.voice or '')[:60],
        encode({**slim_report(result.report), 'modelCalls': result.model_calls, 'robotRuns': result.robot_runs, 'notes': [str(note)[:300] for note in result.notes][:20]}),
        encode(result.review) if result.review is not None else None, lesson_id))
    conn.execute('DELETE FROM lesson_audio WHERE lesson_id=?', (lesson_id,))
    conn.execute('DELETE FROM lesson_another WHERE lesson_id=?', (lesson_id,))   # they explained steps of the version before
    conn.executemany('INSERT INTO lesson_audio VALUES (?,?,?)', [(lesson_id, clip, data) for clip, data in (result.audio or {}).items()])


def audio(conn, lesson_id):
    return {row['clip']: bytes(row['mp3']) for row in conn.execute('SELECT clip,mp3 FROM lesson_audio WHERE lesson_id=?', (lesson_id,))}


def save_kit_request(conn, now, upload_id, subskill_id, request, practice_test_id=None):
    conn.execute('INSERT INTO lesson_kit_requests(id,upload_id,practice_test_id,subskill_id,request_json,created_at) VALUES (?,?,?,?,?,?)',
                 (uid(), upload_id, practice_test_id, subskill_id, encode(request), now))


def today(conn, account_id, now, practice=False):
    """This family's lesson builds since midnight (only those from practice puzzles, with `practice`), as (used, tries).

    `used` counts against the family's lessons for the day: those made or being made. A build that did not work out gives its
    place back, and a page with nothing to teach never took one. `tries` counts every time a build was started."""
    rows = conn.execute("""SELECT j.status,j.outcome_json,j.attempts,j.created_at FROM lesson_jobs j JOIN kid_profiles k ON k.id=j.kid_id
        WHERE k.account_id=? AND j.created_at>=?""" + (' AND j.practice_test_id IS NOT NULL' if practice else ''), (account_id, now - 26 * 3600)).fetchall()
    day, used, tries = CONFIG.date(now), 0, 0
    for row in rows:
        code = (decode(row['outcome_json'], {}) or {}).get('code')
        if CONFIG.date(row['created_at']) != day or is_waiting(row) or (row['status'] == 'none' and code in {'nothing_to_teach', 'upload_gone'}):
            continue
        used += row['status'] in {'queued', 'running', 'done'}
        tries += max(1, row['attempts'])
    return used, tries


def left_today(conn, account_id, now, practice=False):
    """How many more lessons this family can get today, or None when there is no limit. Practice puzzles have a smaller
    share of the same day's lessons (backend/practice/followup.py)."""
    limit = LessonSettings.from_env().builds_per_day
    left = None
    if limit:
        used, tries = today(conn, account_id, now)
        left = 0 if tries >= limit * TRIES_PER_LESSON else max(0, limit - used)
    if practice:
        from backend.practice.followup import LESSONS_PER_DAY
        share = max(0, LESSONS_PER_DAY - today(conn, account_id, now, practice=True)[0])
        left = share if left is None else min(left, share)
    return left
