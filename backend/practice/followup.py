"""What a finished set of puzzles leads to.

Each set has one focus skill: the skill missed most. Its lesson and its game are about that skill, so they match what
the parent sees on the skill map, and from the next day the child is asked to try its topic again for as long as the
skill still needs support. The skill map, lessons and games are the ones uploads already use.
"""
import json

from backend.gap.config import CONFIG

from . import bank, check

# A lesson costs model calls and a voice, so practice gets at most this many a day, inside the family's own daily limit
# (backend/lessons/library.py counts both).
LESSONS_PER_DAY = 2
DAY = 24 * 3600


def decode(value, default=None):
    try:
        return json.loads(value) if value else default
    except (TypeError, ValueError):
        return default


def answers(conn, test_id):
    return conn.execute('SELECT * FROM practice_answers WHERE test_id=? ORDER BY position', (test_id,)).fetchall()


def by_misses(rows):
    """The skills that were missed, most misses first, then in teaching order. "I haven't learned this yet" is a miss here."""
    count = {}
    for row in rows:
        if row['result'] != 'right':
            count[row['skill_id']] = count.get(row['skill_id'], 0) + 1
    return sorted(count, key=lambda skill: (-count[skill], bank.skills()[skill]['order']))


def _spot_topics(rows):
    """What Find my spot says about each topic it asked: (known, to learn, unsure). A topic is only one to learn after a
    second look: missed twice, or "I haven't learned this yet". One slip settles nothing."""
    said = {}
    for row in rows:
        said.setdefault(row['topic_id'], []).append(row['result'])
    learn = {topic for topic, how in said.items() if 'not_learned' in how or how.count('wrong') > 1}
    known = {topic for topic, how in said.items() if set(how) == {'right'}}
    return known, learn, set(said) - known - learn


def outcome(test, rows):
    """What the ten answers say: {focus, missed, learnNext, knows}. `focus` is a skill id, or None at the very end of grade 7."""
    topics = bank.topics()
    missed = by_misses(rows)
    learn_next, knows = None, []
    if test['kind'] == 'spot':
        known, learn, unsure = _spot_topics(rows)
        knows = sorted(known, key=lambda topic: topics[topic]['order'])
        if learn:
            learn_next = min(learn, key=lambda topic: topics[topic]['order'])
        elif rows[-1]['topic_id'] in unsure and [row['topic_id'] for row in rows].count(rows[-1]['topic_id']) == 1:
            learn_next = rows[-1]['topic_id']   # the last puzzle was the first miss, with no room for a second look
        else:
            after = bank.next_topic(rows[-1]['topic_id'])
            learn_next = after['id'] if after else None
        inside = [skill for skill in missed if bank.skills()[skill]['topic'] == learn_next]
        focus = inside[0] if inside else topics[learn_next]['skills'][0]['id'] if learn_next else None
    elif missed:
        focus = missed[0]
    elif test['kind'] == 'unit':
        after = bank.next_unit(test['unit_id'])
        focus = after['topics'][0]['skills'][0]['id'] if after else None
    else:
        after = bank.next_topic(test['topic_id'])
        focus = after['skills'][0]['id'] if after else None
    if focus in missed:
        missed = [focus, *(skill for skill in missed if skill != focus)]
    return dict(focus=focus, missed=missed, learnNext=learn_next, knows=knows)


# ------------------------------------------------------------------ the skill map

def events(conn, kid_id, subskill_id):
    """Answers from finished sets, as the skill rules read work: a set counts like one upload, on the day it was finished.
    "I haven't learned this yet" is passed on as itself: it is never a wrong answer, and never nothing."""
    said = dict(right='correct', wrong='incorrect')
    return [dict(source='practice_test', eligible=True, correctness=said.get(row['result'], 'not_learned'),
                 fingerprint=f"practice:{row['question_id']}", group=f"practice:{row['test_id']}", created_at=row['finished_at'])
            for row in conn.execute("""SELECT a.question_id,a.result,a.test_id,t.finished_at FROM practice_answers a
                JOIN practice_tests t ON t.id=a.test_id WHERE t.kid_id=? AND t.state='finished' AND a.skill_id=?
                ORDER BY t.finished_at,a.test_id,a.position""", (kid_id, subskill_id))]


def evidence(conn, kid_id):
    """For the parent's skill map: every finished set that asked about a skill, newest first, by skill."""
    found = {}
    # The parts of one check-up are told as one.
    for row in conn.execute("""SELECT a.skill_id,COALESCE(t.checkup_id,t.id) AS id,MAX(t.finished_at) AS finished_at,SUM(a.result='right') AS got,COUNT(*) AS asked,SUM(a.result='not_learned') AS unlearned FROM practice_answers a
            JOIN practice_tests t ON t.id=a.test_id WHERE t.kid_id=? AND t.state='finished'
            GROUP BY a.skill_id,COALESCE(t.checkup_id,t.id) ORDER BY finished_at DESC,id""", (kid_id,)):
        found.setdefault(row['skill_id'], []).append(dict(testId=row['id'], at=row['finished_at'], right=row['got'], asked=row['asked'], notLearned=row['unlearned']))
    return found


def skill_pool(conn, kid_id):
    """Skills a child may play a game for because of a finished set: [(when, [skill ids])], newest first."""
    found = []
    for test in conn.execute("SELECT * FROM practice_tests WHERE kid_id=? AND state='finished' ORDER BY finished_at DESC,id", (kid_id,)).fetchall():
        result = decode(test['result_json'], {})
        asked = [row[0] for row in conn.execute('SELECT DISTINCT skill_id FROM practice_answers WHERE test_id=?', (test['id'],))]
        found.append((test['finished_at'], list(dict.fromkeys(filter(None, [test['focus_skill_id'], *(result.get('missed') or []), *asked])))))
    return found


# ------------------------------------------------------------------ the game

def game(conn, test, now):
    """The game to play now: one for the focus skill, or for the next missed skill that has one, or first one for the earlier skill it
    builds on (backend/gap/foundation.py). None when none has."""
    from backend.games import library
    from backend.games.config import GameSettings
    settings = GameSettings.from_env()
    if not settings.enabled:
        return None
    for skill in filter(None, dict.fromkeys([test['focus_skill_id'], *(decode(test['result_json'], {}).get('missed') or [])])):
        version = library.playable(conn, skill, settings.require_approval, settings.premade)
        if version:
            from backend.games.service import first_today
            earlier = first_today(conn, test['kid_id'], skill, settings, now)
            if earlier and earlier[0]['subskill_id'] in bank.skills():
                skill, version = earlier[0]['subskill_id'], earlier[1]
            return dict(skillId=skill, title=version['title'], topic=topic_name(skill))
    return None


def topic_name(skill_id):
    return bank.topics()[bank.skills()[skill_id]['topic']]['name']


# ------------------------------------------------------------------ the lesson

def lessons_on(making=False):
    """Whether lessons are shown, and with `making`, whether a new one can be made."""
    from backend.lessons.config import LessonSettings, model_configured
    settings = LessonSettings.from_env()
    return settings.enabled and (not making or (settings.autobuild and 'math' in settings.subjects and model_configured()))


def lesson_skill(missed):
    """The first missed skill a lesson can be made for. A lesson needs arithmetic code can work again, so a skill with no
    plain problem to fall back on (sorting shapes, say) can't have one, and no lesson is promised for it."""
    return next((skill for skill in missed if bank.starters().get(skill)), None)


def _unwatched(conn, kid_id, skill_id):
    row = conn.execute("""SELECT l.id FROM lessons l WHERE l.kid_id=? AND l.subskill_id=?
        AND NOT EXISTS(SELECT 1 FROM lesson_views v WHERE v.lesson_id=l.id AND v.kid_id=l.kid_id) ORDER BY l.created_at DESC,l.id LIMIT 1""", (kid_id, skill_id)).fetchone()
    return row['id'] if row else None


def _in_the_making(conn, kid_id, skill_id):
    """Another set of this child's whose lesson on the same skill is still being made."""
    for row in conn.execute("""SELECT t.id,t.result_json FROM lesson_jobs j JOIN practice_tests t ON t.id=j.practice_test_id
            WHERE t.kid_id=? AND j.status IN ('queued','running')""", (kid_id,)).fetchall():
        if decode(row['result_json'], {}).get('lessonSkill') == skill_id:
            return row['id']
    return None


def plan_lesson(conn, security, account_id, kid_id, test_id, missed):
    """Decide the lesson for a set that was just finished. Returns what to keep on the set, and queues a build if one is needed."""
    from backend.lessons import library
    skill = lesson_skill(missed)
    if not skill or not lessons_on(making=True):
        return {}
    waiting = _unwatched(conn, kid_id, skill)
    if waiting:
        return dict(lessonSkill=skill, lessonId=waiting)
    other = _in_the_making(conn, kid_id, skill)
    if other:
        return dict(lessonSkill=skill, lessonFrom=other)
    now = security.clock.now()
    if library.left_today(conn, account_id, now, practice=True) == 0:
        # Today's lessons are used up: this one is kept and made when the next day starts (`lesson` says "tomorrow" until then).
        library.hold(conn, kid_id, None, now, practice_test_id=test_id)
    else:
        library.enqueue(conn, kid_id, None, now, practice_test_id=test_id)
    return dict(lessonSkill=skill)


def lesson(conn, security, test, retry=False, _again=True):
    """Where this set's lesson stands: None when none was planned, or {state, skill, topic, row}.
    `state` is building, ready, tomorrow (today's lessons are used up, and this one is kept for the next day) or failed, and
    `row` is the lesson once there is one. With `retry`, a build that only
    failed because the model or the voice could not be reached is put back in line."""
    from backend.lessons import library
    result = decode(test['result_json'], {})
    skill = result.get('lessonSkill')
    if not skill or not lessons_on():
        return None
    view = dict(state='failed', skill=skill, topic=topic_name(skill), row=None)
    row = library.lesson_for(conn, test['kid_id'], None, practice_test_id=test['id'])
    if not row and result.get('lessonId'):
        row = library.owned_lesson(conn, test['kid_id'], result['lessonId'])
    if row:
        return {**view, 'state': 'ready', 'row': row}
    now = security.clock.now()

    def full():
        family = conn.execute('SELECT account_id FROM kid_profiles WHERE id=?', (test['kid_id'],)).fetchone()['account_id']
        return library.left_today(conn, family, now, practice=True) == 0

    job = library.job_for(conn, None, now, practice_test_id=test['id'])
    if retry and library.may_retry(job, now):
        if full():
            library.hold(conn, test['kid_id'], None, now, practice_test_id=test['id'])
            return {**view, 'state': 'tomorrow'}
        library.enqueue(conn, test['kid_id'], None, now, practice_test_id=test['id'])
        return {**view, 'state': 'building', 'queued': True}
    if library.is_waiting(job) and full():
        return {**view, 'state': 'tomorrow'}
    if job and job['status'] in {'queued', 'running'}:
        return {**view, 'state': 'building', 'queued': job['status'] == 'queued'}
    if result.get('lessonFrom') and _again:
        other = conn.execute('SELECT * FROM practice_tests WHERE id=? AND kid_id=?', (result['lessonFrom'], test['kid_id'])).fetchone()
        return lesson(conn, security, other, retry, False) if other else view
    return view


def findings(conn, kid_id, test_id):
    """What a lesson may be taught from, in the shape the lesson engine takes (see backend/lessons/findings.py): the
    puzzles this child got wrong on the lesson's skill, then plain problems on the same skill to work out from the start.
    Each carries `expected`, the bank's own answer, which the lesson's answer key has to agree with."""
    from backend.gap.vision import redact
    from backend.lessons.findings import private_values
    test = conn.execute("SELECT * FROM practice_tests WHERE id=? AND kid_id=? AND state='finished'", (test_id, kid_id)).fetchone()
    skill = decode(test['result_json'], {}).get('lessonSkill') if test else None
    if not skill:
        return None
    kid = conn.execute('SELECT grade FROM kid_profiles WHERE id=?', (kid_id,)).fetchone()
    private, items = private_values(conn, kid_id), []

    def item(number, ref, problem, kid_answer, expected, context, open_ok):
        safe = redact([problem, kid_answer], private) == [problem, kid_answer]
        return {'n': number, 'ref': ref, 'problem': problem[:600], 'choices': [], 'context': context, 'kid_answer': kid_answer[:200], 'kid_work': '',
                'answer': '', 'check': '', 'slip': '', 'expected': expected, 'subskill_id': skill, 'marked': '' if open_ok else 'not right', 'confidence': 'clear', 'unsure': '',
                'ask': bool(safe and not open_ok and kid_answer), 'right_ok': False, 'open_ok': bool(open_ok and safe), 'hold': bool(open_ok or not safe or not kid_answer)}

    for row in answers(conn, test_id):
        if row['skill_id'] != skill or row['result'] != 'wrong':
            continue
        question = decode(row['question_json'], {})
        miss = check.missed(question, decode(row['answer_json']))
        note = check.plain(question.get('pictureNote') or '')
        items.append(item(f"puzzle {row['position']}", f"{test_id}:{row['position']}", miss['problem'], miss['kid_answer'], miss['answer'], [note[:600]] if note else [], False))
    # The plain problems this child has already had a lesson on come last, the oldest of them first, so asking twice brings another one.
    had = [row['problem_id'].rpartition(':start')[2] for row in conn.execute(
        "SELECT problem_id FROM lessons WHERE kid_id=? AND subskill_id=? AND problem_id LIKE '%:start%' ORDER BY created_at,id", (kid_id, skill))]
    for index, starter in sorted(enumerate(bank.starters().get(skill) or [], 1), key=lambda one: max((at for at, number in enumerate(had) if number == str(one[0])), default=-1)):
        items.append(item(f'practice problem {index}', f'{test_id}:start{index}', check.plain(starter['problem']), '', check.plain(starter['answer']), [], True))
    return {'kid': {'grade': str(kid['grade']) if kid else ''}, 'page': {'title': 'Practice puzzles', 'subject': 'Math'}, 'items': items, 'private': private,
            'keys': {}, 'pending': {}, 'practice': True}


def topic_to_practice(conn, kid_id, test):
    """Ten puzzles to offer after Find my spot, so there is always something next: the topic to learn next, or once
    everything asked was known, a topic of that grade the child has not practiced yet."""
    topics, result = bank.topics(), decode(test['result_json'], {})
    if result.get('learnNext') in topics:
        return topics[result['learnNext']]
    asked = {row['topic_id'] for row in answers(conn, test['id'])}
    done = {row[0] for row in conn.execute("SELECT topic_id FROM practice_tests WHERE kid_id=? AND kind='topic' AND state='finished'", (kid_id,))}
    mine = [topic for topic in topics.values() if topic['grade'] == test['grade']]
    return next((topic for skip in (asked | done, done, set()) for topic in mine if topic['id'] not in skip), None)


# ------------------------------------------------------------------ checking again

def try_again(conn, security, kid_id):
    """The topic to try again, from the day after a finished set: one whose skill needs support, newest first, and after
    those one with a lone miss to check again."""
    from backend.gap.service import skill_state
    today, seen, later = CONFIG.date(security.clock.now()), set(), None
    for test in conn.execute("SELECT * FROM practice_tests WHERE kid_id=? AND state='finished' AND focus_skill_id IS NOT NULL ORDER BY finished_at DESC,id LIMIT 60", (kid_id,)).fetchall():
        skill = test['focus_skill_id']
        if skill in seen or skill not in bank.skills():
            continue
        seen.add(skill)
        last = conn.execute("""SELECT MAX(t.finished_at) FROM practice_tests t JOIN practice_answers a ON a.test_id=t.id
            WHERE t.kid_id=? AND t.state='finished' AND a.skill_id=?""", (kid_id, skill)).fetchone()[0]
        if last is None or CONFIG.date(last) >= today:
            continue
        status, topic = skill_state(conn, kid_id, skill)['status'], bank.topics()[bank.skills()[skill]['topic']]
        if status == 'needs_support':
            return topic
        if status == 'check_again':
            later = later or topic
    return later
