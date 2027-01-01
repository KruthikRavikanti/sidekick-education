"""Lessons a child can watch: the card on their results page, the lesson page, and the record that it was finished.

A lesson belongs to one child and one upload, or one finished set of practice puzzles. Finishing one is kept for the family's history and changes
nothing else: it never moves a skill's status and creates no evidence about the child's work.
"""
import hmac
import logging
import re
import shutil
import time

from backend.accounts.security import AccountError
from backend.gap.catalog import get_subskill
from backend.gap.names import shown
from backend.gap.service import authorize

from . import earlykey, findings, library, need
from .config import LessonSettings, model_configured
from .engine import intake
from .engine.checks import check_fact
from .frame import build_document, frame_headers

log = logging.getLogger(__name__)


def _lesson_need(conn, lesson, script=None):
    """What a stored lesson is about: {skillId, label, slip}, or None when it was not built on something the child missed.
    Kept with the lesson when it is built; worked out again here, from what is stored, for a lesson from before that."""
    script = script if script is not None else library.decode(lesson['lesson_json'], {}) or {}
    kept, source = script.get('need'), script.get('source') or {}
    if isinstance(kept, dict) and kept.get('skillId') and kept.get('label'):
        return {name: kept.get(name) for name in ('skillId', 'label', 'slip')}
    row = intake.skill_rows().get(lesson['subskill_id'])
    if not row or source.get('right') or source.get('open'):
        return None
    problem, answer = str(source.get('problem') or ''), str(source.get('answer') or '')
    stored = conn.execute('SELECT extraction_json FROM homework_problems WHERE id=? AND kid_id=?', (lesson['problem_id'], lesson['kid_id'])).fetchone()
    if stored:   # the question as it was read, not as the lesson shortened it
        problem = str((((library.decode(stored['extraction_json'], {}) or {}).get('question') or {}).get('text')) or problem)
    check = next((str(fact) for fact in script.get('facts') or [] if re.search('[=≈]', str(fact)) and re.split('[=≈]', str(fact))[-1].strip() == answer), '')
    return need.describe(row, need.slips_in(problem, source.get('kid_answer') or '', answer, check), problem, check)


def need_for_upload(conn, upload_id, now=None):
    """The one need this upload shows, decided the same way its lesson is, or None when nothing on it was missed.

    {skillId, label, slip, problemId, settled}. `skillId` and `label` are the mistake's when code knows it ("Sharing equally,
    not taking away"), else the question's own skill; `slip` is the mistake in a grown-up's words, or None. `problemId` is
    the stored problem it was seen on (its evidence stays on that problem's own skill). `settled` is False for the moment
    an answer key is still being worked out: ask again shortly, since the mistake may still turn out to be known.
    Reads what is stored: no model call. Once the upload has its lesson, the answer is that lesson's."""
    upload = conn.execute('SELECT id,kid_id,state FROM homework_uploads WHERE id=?', (upload_id,)).fetchone()
    if not upload:
        return None
    kid_id, settings = upload['kid_id'], LessonSettings.from_env()
    lesson = library.lesson_for(conn, kid_id, upload_id)
    if lesson:
        about = _lesson_need(conn, lesson)
        return {**about, 'problemId': lesson['problem_id'], 'settled': True} if about else None
    found = findings.page_findings(conn, kid_id, upload_id, settings.subjects) if upload['state'] == 'completed' else None
    asked = [item for item in found['items'] if item['ask']] if found else []
    if not asked:
        return None
    now, asked_refs = time.time() if now is None else now, {item['ref'] for item in asked}
    settled = not any(ref in asked_refs and now - at < earlykey.PENDING_SECONDS for ref, at in found['pending'].items())
    keyless = [dict(item) for item in asked if item['ref'] not in found['keys']]
    # The lesson's own pick, from the answer keys kept while the page was checked (earlykey.py).
    findings.apply_key(found, [entry for ref, entry in found['keys'].items() if ref in asked_refs])
    picked = intake.brief(findings.engine_findings(found))['target']
    if picked:
        return {**need.of_brief(picked), 'problemId': picked['item']['ref'], 'settled': settled}
    # No key yet (or none could be made): the same order the lesson picks in, with what the question alone can show.
    rows, best = intake.skill_rows(), None
    for item in (entry for entry in keyless if entry['subskill_id'] in rows):
        slips = need.slips_in(item['problem'], item['kid_answer'])
        same = sum(1 for other in keyless if other['subskill_id'].rsplit('-', 1)[0] == item['subskill_id'].rsplit('-', 1)[0])
        score = (3 if slips else 0) + same
        if best is None or score > best[0]:
            best = (score, item, slips)
    if best is None:
        return None   # every key says the child's answer holds up: nothing here to follow
    _, item, slips = best
    return {**need.describe(rows[item['subskill_id']], slips, item['problem']), 'problemId': item['ref'], 'settled': settled}


def shared_mistake(conn, kid_id, upload_id):
    """One sentence for the parent when two or more misses on a page come from the same mistake, or None.

    A miss counts only when exactly one known mistake gives just what the child wrote, checked against an answer key that
    code re-worked. Misses that have nothing to do with each other never get a sentence. No model call."""
    found = findings.page_findings(conn, kid_id, upload_id, ('math',))
    missed = [item for item in found['items'] if item['ask']] if found else []
    if len(missed) < 2:
        return None
    asked = {item['ref'] for item in missed}
    findings.apply_key(found, [entry for ref, entry in found['keys'].items() if ref in asked])
    counts = {}
    for item in missed:
        if item.get('hold') and item['ref'] in found['keys']:
            continue   # its key does not fit the page
        sure = item.get('check') and check_fact(item['check']) is True and intake.fits(item)
        slips = need.slips_in(item['problem'], item['kid_answer'], *((item['answer'], item['check']) if sure else ()))
        words = need.shared_words(slips[0], item['problem']) if len(slips) == 1 else None
        if words:
            counts[words] = counts.get(words, 0) + 1
    words = max(counts, key=counts.get, default=None)
    return words.format(count=counts[words]) if words and counts[words] > 1 else None


def _card(conn, lesson):
    subskill = get_subskill(conn, lesson['subskill_id'])
    script = library.decode(lesson['lesson_json'], {}) or {}
    about = _lesson_need(conn, lesson, script)
    # How long the lesson runs when every turn goes well: the lines that are always spoken, and a few seconds for each turn.
    clips, seconds = script.get('clips') or {}, 0.0
    for part in script.get('parts') or []:
        for step in part.get('steps') or []:
            if 'say' in step:
                seconds += float((clips.get(step['say']) or {}).get('d') or 0)
            elif 'turn' in step:
                seconds += 8 + float((clips.get(step['turn'].get('after')) or {}).get('d') or 0)
            elif 'wait' in step:
                seconds += float(step['wait'] or 0) / 1000
    return dict(id=lesson['id'], title=re.sub(r'\s*—\s*', ', ', lesson['title']), skill=about['label'] if about and about['slip'] else shown(subskill['subskill_id'], subskill['subskill']) if subskill else None,
                problem=str((script.get('source') or {}).get('label') or '')[:80], minutes=max(1, round(seconds / 60)))


def _makes_lessons(settings):
    """Whether lessons are made here at all. How many are left today is library.left_today."""
    return settings.autobuild and model_configured()


def _owned_upload(conn, kid_id, upload_id):
    upload = conn.execute('SELECT id,state FROM homework_uploads WHERE id=? AND kid_id=?', (upload_id, kid_id)).fetchone()
    if not upload:
        raise AccountError('not_found', 'That work is no longer here.', 404)
    return upload


def suggestion(security, kid_id, upload_id, active):
    """What the lesson card on a child's results page should show for this upload.

    With `state` none, `reason` says why, so two very different days never look alike: "daily_limit" (today's lessons are
    used up, and this page's lesson is kept for tomorrow) and "nothing_to_teach" (this page needs no lesson). A lesson that
    could not be made has no reason: the child's page simply goes on without one."""
    settings = LessonSettings.from_env()
    card = dict(enabled=True, state='none', reason=None, lesson=None, canRequest=False)
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'kid')
        if not settings.enabled:
            return {**card, 'enabled': False, 'state': 'off'}
        upload = _owned_upload(conn, kid_id, upload_id)
        lesson = library.lesson_for(conn, kid_id, upload_id)
        if lesson:
            return {**card, 'state': 'ready', 'lesson': _card(conn, lesson)}
        if upload['state'] != 'completed':
            # The page is still being read (or could not be). The card looks again while it is pending.
            return {**card, 'reason': 'analysis_failed' if upload['state'] == 'failed' else 'analysis_pending'}
        now = security.clock.now()
        job = library.job_for(conn, upload_id, now)
        if library.is_waiting(job) and library.left_today(conn, active.account_id, now) == 0:
            return {**card, 'reason': 'daily_limit'}
        if job and job['status'] in {'queued', 'running'}:
            # A queued build that nothing is working on (the server restarted) is picked up again by asking for it.
            return {**card, 'state': 'building', 'canRequest': job['status'] == 'queued'}
        if job and (library.decode(job['outcome_json'], {}) or {}).get('code') == 'nothing_to_teach':
            return {**card, 'reason': 'nothing_to_teach'}
        return {**card, 'canRequest': (job is None or library.may_retry(job, now)) and _makes_lessons(settings)}


def request_build(security, kid_id, upload_id, active):
    """Ask for this upload's lesson. Returns whether a build is on its way and whether the queue needs a push."""
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'kid')
        return ask_for_lesson(conn, kid_id, upload_id, active.account_id, security.clock.now())


def ask_for_lesson(conn, kid_id, upload_id, account_id, now):
    """The same for the child's page and for the server itself, when an upload has been checked (after_upload.py): one
    lesson for an upload at most, under the same limits, whoever asks and however often. `reason` is there when the answer
    is no for a reason the child's page tells apart (see `suggestion`)."""
    settings = LessonSettings.from_env()
    if not settings.enabled:
        return dict(queued=False, state='off', kick=False)
    upload = _owned_upload(conn, kid_id, upload_id)
    none = dict(queued=False, state='none', kick=False)
    if library.lesson_for(conn, kid_id, upload_id):
        return {**none, 'state': 'ready'}
    job, left = library.job_for(conn, upload_id, now), library.left_today(conn, account_id, now)
    if library.is_waiting(job) and left == 0:
        return {**none, 'reason': 'daily_limit'}
    if job and job['status'] in {'queued', 'running'}:
        return {**none, 'state': 'building', 'kick': job['status'] == 'queued'}
    if upload['state'] != 'completed' or not _makes_lessons(settings):
        return none
    if job is None:
        # A page with nothing to teach from (no clear miss, no clear right answer to take further, and no clearly read
        # problem without an answer to work out from the start, each when that is on) is settled here, from what is already stored: no build, no model call, and the child's page never says a
        # lesson is coming when none can be.
        found = findings.page_findings(conn, kid_id, upload_id, settings.subjects, settings.when_all_right, settings.when_unanswered)
        if not found or not any(entry['ask'] for entry in found['items']):
            library.record_none(conn, kid_id, upload_id, now, 'nothing_to_teach')
            return {**none, 'reason': 'nothing_to_teach'}
    if left == 0:
        # Today's lessons are used up. This one is kept and made when the next day starts, so the child can be told so.
        return {**none, 'reason': 'daily_limit'} if library.hold(conn, kid_id, upload_id, now) else none
    queued = library.enqueue(conn, kid_id, upload_id, now)
    return {**none, 'queued': bool(queued), 'state': 'building' if queued else 'none', 'kick': bool(queued)}


def _owned(conn, security, kid_id, lesson_id, active):
    authorize(security, conn, kid_id, active, 'kid')
    if not LessonSettings.from_env().enabled:
        raise AccountError('not_found', 'Lessons are not turned on.', 404)
    lesson = library.owned_lesson(conn, kid_id, lesson_id)
    if not lesson:
        raise AccountError('not_found', 'That lesson was not found.', 404)
    return lesson


def lesson_view(security, kid_id, lesson_id, active):
    with security.db.transaction() as conn:
        lesson = _owned(conn, security, kid_id, lesson_id, active)
        return dict(**_card(conn, lesson), uploadId=lesson['upload_id'], practiceTestId=lesson['practice_test_id'], skillId=lesson['subskill_id'],
                    messageToken=lesson['message_token'], frameVersion=lesson['frame_version'])


def _script(conn, lesson):
    """The lesson's script with the look back a child sees before it starts (lookback.py). Added when it is shown, so every
    stored lesson has it. A lesson plays without it rather than not at all."""
    from . import lookback
    script = library.decode(lesson['lesson_json'])
    try:
        script['recap'] = lookback.recap(conn, lesson, script)
    except Exception:
        log.exception('No look back for lesson %s', lesson['id'])
        script['recap'] = None
    return script


def lesson_frame(security, kid_id, lesson_id, active):
    """The locked document for one lesson: (html, headers). Everything it needs is inside it."""
    with security.db.transaction() as conn:
        lesson = _owned(conn, security, kid_id, lesson_id, active)
        sound, script = library.audio(conn, lesson_id), _script(conn, lesson)
    from . import another
    html, nonce = build_document(script, lesson['kit_js'], sound, token=lesson['message_token'], next_label='Keep going', another=another.available())
    return html, frame_headers(nonce)


def finish(security, kid_id, lesson_id, body, active):
    """Record that the child reached the end. The same finish sent twice is kept once."""
    with security.db.transaction() as conn:
        lesson = _owned(conn, security, kid_id, lesson_id, active)
        if not hmac.compare_digest(lesson['message_token'], body.token):
            raise AccountError('invalid_request', 'Check the information and try again.', 400)
        conn.execute('INSERT OR IGNORE INTO lesson_views VALUES (?,?,?,?,?,?,?,?)', (library.uid(), lesson_id, kid_id, body.key, int(body.result.whole), body.result.ms,
                     library.encode([turn.model_dump() for turn in body.result.turns]), security.clock.now()))
        return dict(ok=True)


# ------------------------------------------------------------------ the parent portal

def _parent_lesson(conn, security, kid_id, lesson_id, active):
    authorize(security, conn, kid_id, active, 'parent')
    lesson = library.owned_lesson(conn, kid_id, lesson_id)
    if not lesson:
        raise AccountError('not_found', 'That lesson was not found.', 404)
    return lesson


PRACTICE_LIMIT = 3


def practice(security, kid_id, active):
    """Up to three of the child's own lessons for their home screen: those not yet watched to the end first, then the
    newest. Like the games beside them, the child is told which lesson, never how a skill is going."""
    settings = LessonSettings.from_env()
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'kid')
        if not settings.enabled:
            return dict(enabled=False, items=[], kick=False)
        now = security.clock.now()
        # A lesson kept for today, or one the server queued itself, may be ready to be made.
        due = any(not library.is_waiting(job) or library.left_today(conn, active.account_id, now, practice=job['practice_test_id'] is not None) != 0
                  for job in conn.execute("SELECT * FROM lesson_jobs WHERE kid_id=? AND status='queued'", (kid_id,)).fetchall())
        from .after_upload import lesson_on_card
        rows = conn.execute("""SELECT l.*, EXISTS(SELECT 1 FROM lesson_views v WHERE v.lesson_id=l.id AND v.kid_id=l.kid_id) AS seen
            FROM lessons l WHERE l.kid_id=? AND l.id!=? ORDER BY seen, l.created_at DESC, l.id LIMIT ?""", (kid_id, lesson_on_card(conn, kid_id, now) or '', PRACTICE_LIMIT)).fetchall()
        return dict(enabled=True, items=[dict(**_card(conn, row), watched=bool(row['seen'])) for row in rows], kick=due)


def _today(conn, kid_id, account_id, now, settings):
    """How many new lessons the family has left today, for the parent: {limit, made, left, tomorrow}, or None when there is no
    limit or no lessons are made. `tomorrow`: a lesson of this child's is kept for the next day."""
    if not (settings.enabled and settings.builds_per_day and _makes_lessons(settings)):
        return None
    left = library.left_today(conn, account_id, now)
    held = conn.execute("SELECT * FROM lesson_jobs WHERE kid_id=? AND status='queued'", (kid_id,)).fetchall()
    return dict(limit=settings.builds_per_day, made=min(library.today(conn, account_id, now)[0], settings.builds_per_day), left=left,
                tomorrow=left == 0 and any(library.is_waiting(job) for job in held))


def history(security, kid_id, active, limit=50):
    """A parent's list of the lessons made for one child, newest first, and how each was watched.

    A watch is kept only when the child reaches the end of the lesson. `firstTry` counts the child's turns, in their
    latest watch, that they got on the first try, and `hints` how often they asked for one."""
    settings = LessonSettings.from_env()
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, active, 'parent')
        rows = conn.execute('SELECT * FROM lessons WHERE kid_id=? ORDER BY created_at DESC,id LIMIT ?', (kid_id, limit)).fetchall()
        # Of every lesson, not only the ones listed.
        totals = conn.execute('''SELECT COUNT(*) AS total, COALESCE(SUM(EXISTS(SELECT 1 FROM lesson_views v WHERE v.lesson_id=l.id AND v.kid_id=l.kid_id)),0) AS watched
            FROM lessons l WHERE l.kid_id=?''', (kid_id,)).fetchone()
        out = []
        for row in rows:
            views = conn.execute('SELECT whole,ms,turns_json,created_at FROM lesson_views WHERE kid_id=? AND lesson_id=? ORDER BY created_at',
                                 (kid_id, row['id'])).fetchall()
            last = views[-1] if views else None
            turns = [turn for turn in (library.decode(last['turns_json'], []) or []) if isinstance(turn, dict)] if last else []
            script = library.decode(row['lesson_json'], {}) or {}
            practiced = conn.execute('SELECT finished_at FROM practice_tests WHERE id=?', (row['practice_test_id'],)).fetchone() if row['practice_test_id'] else None
            out.append(dict(**_card(conn, row), createdAt=row['created_at'], uploadId=row['upload_id'],
                            practiceTestId=row['practice_test_id'], practicedAt=practiced['finished_at'] if practiced else None,
                            fromRightAnswer=bool((script.get('source') or {}).get('right')), fromUnanswered=bool((script.get('source') or {}).get('open')),
                            watched=len(views), lastWatchedAt=last['created_at'] if last else None,
                            fromStart=bool(last['whole']) if last else False, minutesWatched=round(last['ms'] / 60000) if last else 0,
                            turns=len(turns), firstTry=sum(1 for turn in turns if int(turn.get('tries') or 0) == 0),
                            hints=sum(int(turn.get('hints') or 0) for turn in turns),
                            alone=next((dict(firstTry=int(turn.get('tries') or 0) == 0 and not turn.get('hints')) for turn in turns if turn.get('alone')), None)))
        return dict(enabled=settings.enabled, lessons=out, **dict(totals), today=_today(conn, kid_id, active.account_id, security.clock.now(), settings))


def parent_lesson(security, kid_id, lesson_id, active):
    """One of the child's lessons, for a parent to watch."""
    with security.db.transaction() as conn:
        lesson = _parent_lesson(conn, security, kid_id, lesson_id, active)
        return dict(**_card(conn, lesson), uploadId=lesson['upload_id'], practiceTestId=lesson['practice_test_id'], frameVersion=lesson['frame_version'])


def parent_frame(security, kid_id, lesson_id, active):
    """The same locked lesson for a parent to watch. It gets a token of its own and no button at the end, so a parent
    watching is never kept as the child's watch."""
    with security.db.transaction() as conn:
        lesson = _parent_lesson(conn, security, kid_id, lesson_id, active)
        sound, script = library.audio(conn, lesson_id), _script(conn, lesson)
    html, nonce = build_document(script, lesson['kit_js'], sound)
    return html, frame_headers(nonce)


_smoke = {'status': 'not_run'}


def set_smoke(result):
    _smoke.clear()
    _smoke.update(result)


def health(security):
    """What is switched on, for the people running Sidekick. Says nothing about any child or page."""
    settings = LessonSettings.from_env()
    from .engine.kit import catalog
    from .robot import available
    with security.db.transaction() as conn:
        tables = bool(conn.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='lessons'").fetchone())
        counts = {row['status']: row['n'] for row in conn.execute('SELECT status,COUNT(*) AS n FROM lesson_jobs GROUP BY status')} if tables else {}
        lessons = conn.execute('SELECT COUNT(*) FROM lessons').fetchone()[0] if tables else 0
    from backend.provider import active_provider
    return dict(enabled=settings.enabled, autobuild=settings.autobuild, review=settings.review, subjects=sorted(settings.subjects), modelSet=model_configured(),
                provider=active_provider(),
                voice=settings.voice, pieces=sum(1 for piece in catalog.PIECES.values() if piece.get('status') == 'ready'),
                robot=available(), node=bool(shutil.which('node')), tables=tables, lessons=lessons, jobs=counts, smoke=dict(_smoke))
