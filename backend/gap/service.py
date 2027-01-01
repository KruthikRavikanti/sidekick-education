"""Private homework evidence and observations, without a standalone practice flow."""
import hashlib
import json
import re
import uuid

from backend.accounts.security import AccountError, kid_view
from . import foundation
from .config import CONFIG
from .reducer import initial_state, reduce_state, strong_play
from .areas import area_for
from .catalog import get_subskill, grade_labels
from .names import shown


def uid():
    return uuid.uuid4().hex


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def decode(value, default=None):
    try:
        return json.loads(value) if isinstance(value, str) else value
    except (ValueError, TypeError):
        return default


def question_fingerprint(question):
    return hashlib.sha256(re.sub(r'\s+', ' ', question or '').strip().casefold().encode()).hexdigest()


def authorize(security, conn, kid_id, expected_session=None, mode=None):
    if expected_session is not None:
        current = security.assert_active(conn, expected_session, mode)
        security.owned_kid(conn, expected_session.account_id, kid_id)
        if current['mode'] == 'kid' and current['active_kid_profile_id'] != kid_id:
            raise AccountError('kid_required', 'Choose this child profile to continue.', 403)
    elif not conn.execute('SELECT 1 FROM kid_profiles WHERE id=?', (kid_id,)).fetchone():
        raise AccountError('not_found', 'That child profile was not found.', 404)


def _state(conn, kid_id, subskill_id):
    row = conn.execute('SELECT state_json FROM skill_states WHERE kid_id=? AND subskill_id=?', (kid_id, subskill_id)).fetchone()
    return initial_state() | (decode(row[0], {}) if row else {})


# The three statuses the table's own check knows. The full state sits beside it, so an older version can still read the row.
STORED_STATUSES = ('unassessed', 'on_track', 'needs_support')


def _save_state(conn, kid_id, subskill_id, state, now):
    conn.execute('INSERT INTO skill_states VALUES (?,?,?,?,?) ON CONFLICT(kid_id,subskill_id) DO UPDATE SET status=excluded.status,state_json=excluded.state_json,updated_at=excluded.updated_at',
                 (kid_id, subskill_id, state['status'] if state['status'] in STORED_STATUSES else 'unassessed', encode(state), now))


def _strong_plays(conn, kid_id, subskill_id=None):
    """Finished games that were done well without hints, oldest first, by skill."""
    found = {}
    for row in conn.execute(
            "SELECT subskill_id, completed_at, result_json FROM game_runs WHERE kid_id=? AND status='completed'"
            + (' AND subskill_id=?' if subskill_id else '') + ' ORDER BY completed_at',
            (kid_id, subskill_id) if subskill_id else (kid_id,)):
        if row['completed_at'] and strong_play(decode(row['result_json'], None)):
            found.setdefault(row['subskill_id'], []).append(dict(at=row['completed_at'], day=CONFIG.date(row['completed_at'])))
    return found


def _homework_state(conn, kid_id, subskill_id, plays=None):
    """One skill's status from retained uploaded work and finished practice sets, grouped by upload or set, from play done well
    and from a game on it that was played as a check and was not (foundation.py)."""
    events = [dict(row) | {'seq': row['id'], 'group': row['upload_id']} for row in conn.execute(
        """SELECT e.*, p.upload_id AS upload_id FROM learning_evidence e
           LEFT JOIN homework_problems p ON p.id=e.source_ref AND p.kid_id=e.kid_id
           WHERE e.kid_id=? AND e.subskill_id=? AND e.source='homework' ORDER BY e.id""",
        (kid_id, subskill_id))]
    from backend.practice.followup import events as practice_events
    practiced = practice_events(conn, kid_id, subskill_id)
    if practiced:
        # Finished practice sets sit beside uploads, in the order they happened.
        events = [event | {'seq': index} for index, event in enumerate(sorted([*events, *practiced], key=lambda event: event['created_at']), 1)]
    if plays is None:
        plays = _strong_plays(conn, kid_id, subskill_id).get(subskill_id, [])
    return reduce_state(None, events, config=CONFIG, plays=plays, checks=foundation.failed_checks(conn, kid_id, subskill_id))[0]


def _recompute(conn, kid_id, subskill_id, now):
    # Replay only retained homework and finished games. Removed quizzes cannot claim mastery or
    # initiate new work through an old persisted state or historical attempt.
    state = _homework_state(conn, kid_id, subskill_id)
    _save_state(conn, kid_id, subskill_id, state, now)
    return state, []


def skill_state(conn, kid_id, subskill_id):
    """One skill's current state, read-only, for callers that have already authorized the child."""
    return _homework_state(conn, kid_id, subskill_id)


def refresh_after_play(conn, kid_id, subskill_id, now):
    """Called in the caller's transaction when a game is finished, so the stored status keeps up."""
    return _recompute(conn, kid_id, subskill_id, now)[0]


def _answers(conn, upload_id):
    """What the child answered on an upload, by question."""
    found = {}
    for row in conn.execute('SELECT fingerprint,extraction_json FROM homework_problems WHERE upload_id=? AND fingerprint IS NOT NULL', (upload_id,)):
        work = (decode(row['extraction_json'], {}) or {}).get('student_work') or {}
        found[row['fingerprint']] = [' '.join(str((work.get(part) or {}).get('text') or '').casefold().split()) for part in ('final_answer', 'selected_choice')]
    return found


def _counted_before(conn, kid_id, problem_id, fingerprint, now):
    """Whether this answer was counted already. A question counts once a day. On a later day it counts again, because the same
    sheet of facts is handed out week after week, unless it is the same sheet of paper sent in again: every question the two
    pages share has the same answer, and one of those was wrong. (Two perfect copies can't be told apart, and both count.)"""
    earlier = conn.execute("""SELECT e.eligible,e.created_at,p.upload_id FROM learning_evidence e LEFT JOIN homework_problems p ON p.id=e.source_ref AND p.kid_id=e.kid_id
        WHERE e.kid_id=? AND e.fingerprint=? AND e.source='homework' AND e.source_ref!=?
        AND e.id<COALESCE((SELECT id FROM learning_evidence WHERE kid_id=e.kid_id AND source='homework' AND source_ref=?),e.id+1)""", (kid_id, fingerprint, problem_id, problem_id)).fetchall()
    if any(row['eligible'] and CONFIG.date(row['created_at']) == CONFIG.date(now) for row in earlier):
        return True
    page = conn.execute('SELECT upload_id FROM homework_problems WHERE id=? AND kid_id=?', (problem_id, kid_id)).fetchone()
    if not page:
        return any(row['eligible'] for row in earlier)
    mine = _answers(conn, page['upload_id'])
    for upload_id in {row['upload_id'] for row in earlier} - {None, page['upload_id']}:
        theirs = _answers(conn, upload_id)
        shared = mine.keys() & theirs.keys()
        if all(mine[key] == theirs[key] for key in shared) and conn.execute(f"""SELECT 1 FROM learning_evidence e JOIN homework_problems p ON p.id=e.source_ref
                WHERE p.upload_id=? AND e.source='homework' AND e.correctness='incorrect' AND e.fingerprint IN ({','.join('?' * len(shared))}) LIMIT 1""", (upload_id, *shared)).fetchone():
            return True
    return False


def record_homework_evidence(security, kid_id, problem_id, subskill_id, correctness, eligible, confidence, signature=None,
                             *, fingerprint=None, question=None, expected_session=None, expected_upload_id=None):
    """Record one authoritative eligible observation per child and question."""
    now = security.clock.now()
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, expected_session)
        if expected_upload_id is not None and not conn.execute("SELECT 1 FROM homework_problems p JOIN homework_uploads u ON u.id=p.upload_id WHERE p.id=? AND p.upload_id=? AND u.kid_id=? AND u.state='processing'", (problem_id, expected_upload_id, kid_id)).fetchone():
            raise AccountError('not_found', 'That work is no longer here.', 404)
        if correctness not in ('correct', 'incorrect', 'ungraded'):
            raise ValueError('Invalid correctness')
        valid_subskill = conn.execute('SELECT id FROM catalog_subskills WHERE id=? AND active=1', (subskill_id,)).fetchone() if subskill_id else None
        if not valid_subskill:
            subskill_id = None
        eligible = bool(eligible and subskill_id and correctness != 'ungraded' and confidence is not None and confidence >= CONFIG.mapping_confidence)
        fingerprint = fingerprint or (question_fingerprint(question) if question else None)
        if eligible and fingerprint and _counted_before(conn, kid_id, problem_id, fingerprint, now):
            eligible = False
        conn.execute('INSERT OR IGNORE INTO learning_evidence(kid_id,subskill_id,source,source_ref,fingerprint,question,correctness,eligible,confidence,signature_json,created_at) VALUES (?,?,\'homework\',?,?,?,?,?,?,?,?)',
                     (kid_id, subskill_id, problem_id, fingerprint, question, correctness, int(eligible), confidence, encode(signature), now))
        row = conn.execute("SELECT * FROM learning_evidence WHERE kid_id=? AND source='homework' AND source_ref=?", (kid_id, problem_id)).fetchone()
        state = _recompute(conn, kid_id, row['subskill_id'], now)[0] if row['subskill_id'] else None
    return dict(evidenceId=row['id'], eligible=bool(row['eligible']), state=state)


def audit_model(security, task, record_ref, outcome, *, model='', prompt_version='', catalog_revision='', confidence=None, explanation='', kid_id=None):
    with security.db.transaction() as conn:
        _audit(conn, security, task, record_ref, outcome, model=model, prompt_version=prompt_version, catalog_revision=catalog_revision, confidence=confidence, explanation=explanation, kid_id=kid_id)


def _audit(conn, security, task, record_ref, outcome, *, model='', prompt_version='', catalog_revision='', confidence=None, explanation='', kid_id=None):
    explanation = re.sub(r'[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}', '[redacted]', explanation or '')[:500]
    if kid_id:
        private_values = _private_values(conn, kid_id)
        if not private_values:
            return
        for value in private_values:
            explanation = re.sub(r'(?<!\w)' + re.escape(value) + r'(?!\w)', '[redacted]', explanation, flags=re.I)
    conn.execute('INSERT INTO model_audits VALUES (?,?,?,?,?,?,?,?,?,?,?)', (uid(), kid_id, task, record_ref, model, prompt_version, catalog_revision, outcome, confidence, explanation, security.clock.now()))


def remove_homework_evidence(security, kid_id, problem_ids, *, expected_session=None):
    """Remove upload-linked observations while preserving independent history. A question that is also on another page of the
    child's still counts, from the oldest page that is left."""
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, expected_session, 'parent' if expected_session else None)
        affected, questions = set(), set()
        for problem_id in problem_ids:
            for row in conn.execute("SELECT subskill_id,fingerprint FROM learning_evidence WHERE kid_id=? AND source='homework' AND source_ref=?", (kid_id, problem_id)):
                affected.add(row['subskill_id'])
                questions.add(row['fingerprint'])
            conn.execute("DELETE FROM learning_evidence WHERE kid_id=? AND source='homework' AND source_ref=?", (kid_id, problem_id))
        for fingerprint in questions - {None}:
            # The copies that were not counted because this page was there, held to the same rules as when they were saved.
            for copy in conn.execute("""SELECT e.id,e.subskill_id,e.source_ref,e.created_at FROM learning_evidence e JOIN homework_problems p ON p.id=e.source_ref AND p.kid_id=e.kid_id
                    WHERE e.kid_id=? AND e.fingerprint=? AND e.source='homework' AND e.eligible=0 AND e.subskill_id IS NOT NULL AND e.correctness!='ungraded' AND e.confidence>=? AND p.teacher_conflict=0
                    ORDER BY e.id""", (kid_id, fingerprint, CONFIG.mapping_confidence)).fetchall():
                if not _counted_before(conn, kid_id, copy['source_ref'], fingerprint, copy['created_at']):
                    conn.execute('UPDATE learning_evidence SET eligible=1 WHERE id=?', (copy['id'],))
                    affected.add(copy['subskill_id'])
        for subskill_id in affected - {None}:
            _recompute(conn, kid_id, subskill_id, security.clock.now())


def _private_values(conn, kid_id):
    row = conn.execute('SELECT k.first_name,k.id,k.account_id,a.email FROM kid_profiles k JOIN accounts a ON a.id=k.account_id WHERE k.id=?', (kid_id,)).fetchone()
    return tuple(row) if row else ()


def _homework_metrics(conn, kid_id):
    # Questions read includes blank/unreadable and pending work. Recognized
    # duplicate questions count once, using the first usable stored final grade.
    # Mapping eligibility affects skill observations, never whether an answer was
    # graded. Unmapped but confidently graded answers retain their actual grade.
    questions = {}
    for row in conn.execute('SELECT id,fingerprint,grading_json FROM homework_problems WHERE kid_id=? ORDER BY created_at,upload_id,page_number,problem_order,id', (kid_id,)):
        identity = row['fingerprint'] or row['id']
        questions.setdefault(identity, 'ungraded')
        grade = (decode(row['grading_json'], {}) or {}).get('correctness')
        if questions[identity] == 'ungraded' and grade in ('correct', 'incorrect'):
            questions[identity] = grade
    return dict(problemsAttempted=len(questions),
                problemsCorrect=list(questions.values()).count('correct'),
                problemsUngraded=list(questions.values()).count('ungraded'))


def _lessons_by_skill(conn, kid_id):
    """The lessons made for this child, newest first, by skill, and when each was last watched."""
    from backend.lessons.config import LessonSettings
    found = {}
    if LessonSettings.from_env().enabled:
        for row in conn.execute("""SELECT l.id,l.title,l.subskill_id,(SELECT MAX(v.created_at) FROM lesson_views v WHERE v.lesson_id=l.id AND v.kid_id=l.kid_id) AS watched
                FROM lessons l WHERE l.kid_id=? ORDER BY l.created_at DESC,l.id""", (kid_id,)):
            found.setdefault(row['subskill_id'], []).append(dict(id=row['id'], title=row['title'], watchedAt=row['watched']))
    return found


def _noticed(conn, event):
    """What to tell a parent about one wrong answer, in a sentence that was written for a parent: where the work went
    off, or the known mix-up it matches. None when Sidekick has nothing plain to say. The other notes kept with an answer
    are about how the match was made, and are never shown."""
    row = conn.execute('SELECT grading_json FROM homework_problems WHERE id=?', (event['source_ref'],)).fetchone()
    work = (decode(row['grading_json'], None) or {}).get('work') if row else None
    slip = str((work or {}).get('slip') or '').strip()
    if slip:
        return slip
    signature = decode(event['signature_json'], None)
    if isinstance(signature, dict) and signature.get('status') in ('matched', 'possible_slip'):
        return str(signature.get('explanation') or '').strip() or None
    return None


def _named(conn, subskill_id):
    row = get_subskill(conn, subskill_id) if subskill_id else None
    return dict(id=subskill_id, name=shown(subskill_id, row['subskill'])) if row else None


def parent_dashboard(security, account_id, kid_id, *, expected_session=None):
    with security.db.transaction() as conn:
        authorize(security, conn, kid_id, expected_session, 'parent' if expected_session else None)
        profile = kid_view(security.owned_kid(conn, account_id, kid_id))
        # This GET is read-only. Calculate from homework, not stale legacy quiz
        # states, and never prepare assignments or invoke a model while reading.
        # The child's own grade, and in high school its usual course and reading band, plus every skill their homework touched.
        math, ela = grade_labels('Math', profile.grade), grade_labels('Reading/ELA', profile.grade)
        rows = conn.execute(f"""SELECT s.* FROM catalog_subskills s WHERE (s.active=1 AND ((s.subject='Math' AND s.grade IN ({','.join('?' for _ in math)}))
            OR (s.subject='Reading/ELA' AND s.grade IN ({','.join('?' for _ in ela)}))))
            OR EXISTS(SELECT 1 FROM learning_evidence e WHERE e.kid_id=? AND e.subskill_id=s.id AND e.source='homework')
            OR s.id IN (SELECT a.skill_id FROM practice_answers a JOIN practice_tests t ON t.id=a.test_id WHERE t.kid_id=? AND t.state='finished')
            OR s.id IN (SELECT subskill_id FROM root_checks WHERE kid_id=?)
            ORDER BY s.subject,s.skill_id,s.subskill_order""", (*math, *ela, kid_id, kid_id, kid_id)).fetchall()
        skills = []
        plays = _strong_plays(conn, kid_id)
        from backend.games.library import offered
        has_game, marked = offered(conn), foundation.marked(conn, kid_id)
        state_of = lambda skill: _homework_state(conn, kid_id, skill, plays.get(skill, []))
        from backend.practice.followup import evidence as practice_evidence
        practiced, lessons = practice_evidence(conn, kid_id), _lessons_by_skill(conn, kid_id)
        for row in rows:
            raw = decode(row['raw_json'], {})
            state = state_of(row['id'])
            evidence, pattern, missed_at = [], None, None
            for event in conn.execute("SELECT * FROM learning_evidence WHERE kid_id=? AND subskill_id=? AND source='homework' ORDER BY id DESC LIMIT 10", (kid_id, row['id'])):
                if missed_at is None and event['eligible'] and event['correctness'] == 'incorrect':
                    missed_at = event['created_at']
                if not pattern and event['eligible'] and event['correctness'] == 'incorrect':
                    pattern = _noticed(conn, event)
                evidence.append(dict(id=str(event['id']), problemId=event['source_ref'], question=event['question'], correctness=event['correctness'], eligible=bool(event['eligible']), createdAt=event['created_at']))
            # The earlier skill the child works on first, and the later one a game on this skill was a check for.
            first = foundation.steps(conn, row['id'], state_of, has_game, marked)[0].skill
            checked = state['status'] == 'needs_support' and state.get('basis') == 'play'
            sets = practiced.get(row['id'], [])
            # The newest miss came from a practice test: the parent is told about that one.
            noticed = next((entry for entry in sets if entry['right'] < entry['asked'] and entry['at'] >= (missed_at or 0)), None)
            skills.append(dict(id=row['id'], subskillId=row['id'], name=shown(row['id'], raw.get('subskill') or row['name']), subject='math' if row['subject'] == 'Math' else 'ela', commonCoreCode=raw.get('ccss_substandard') or row['skill_id'], status=state['status'],
                               area=area_for(raw, row['id'], row['subject']),
                               basis=state.get('basis'), closedGap=bool(state.get('closed_gap')), strongPlays=int(state.get('strong_plays') or 0),
                               shownDays=int(state.get('shown_days') or 0), shownDaysNeeded=CONFIG.success_days_to_close_gap,
                               missed=state['incorrect_count'], gotRight=state['correct_count'], lastShownAt=state.get('last_shown'),
                               parentExplanation=raw.get('parent_explain'), observedPattern=pattern, homeTip=raw.get('home_tip'), evidence=evidence,
                               workingOnFirst=_named(conn, first) if first != row['id'] else None,
                               checkedFor=_named(conn, foundation.builds_up_to(conn, kid_id, row['id'])) if checked else None,
                               practiceTests=sets[:10], practiceNoticed=noticed, lessons=lessons.get(row['id'], [])))
        priority = {'needs_support': 0, 'check_again': 1, 'new_to_them': 2, 'on_track': 3, 'unassessed': 4}
        skills.sort(key=lambda skill: priority[skill['status']])
        analytics = _homework_metrics(conn, kid_id)
    return dict(profile=profile.model_dump(), skills=skills, analytics=analytics)
