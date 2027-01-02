"""Show what you know: a check-up over a whole grade. Each part counts at once, what was missed decides what is asked next, and the end leads to
lessons, a game and the parent's page."""
import json
import sqlite3
from collections import Counter

import pytest

from backend.practice import bank, check, checkup, followup
from backend.tests.account_helpers import create_child, mutate, picker, select_child, unlock
from backend.tests.test_games import games_on, store  # noqa: F401  (fixtures and helpers)
from backend.tests.test_lessons import family, lessons_on, no_stand_ins_left_behind, stand_ins  # noqa: F401
from backend.tests.test_migrations import database_before
from backend.tests.test_practice import begin, parent, play, question_now, results, send_answer, skill_on_map, solve

DAY = 86_400
TOPICS = bank.topics()
GRADE_3 = [topic for topic in TOPICS if TOPICS[topic]['grade'] == '3']
ROOT, BUILT = '3.NF.A.1', '3.NF.A.2'   # a fraction, and then fractions on a number line, which builds on it


@pytest.fixture
def says(monkeypatch):
    """Play a set with each puzzle right, wrong or new as `how` says, whatever its element."""
    def go(client, security, test_id, how=lambda q: 'right'):
        monkeypatch.setattr(check, 'is_right', lambda q, a: how(q) != 'wrong')
        return play(client, security, test_id, lambda q: 'new' if how(q) == 'new' else 'right')
    return go


def start(client, grade='3', **more):
    response = mutate(client, 'POST', '/api/practice/kid/tests', json={'kind': 'grade', 'grade': grade, **more})
    assert response.status_code == 200, response.text
    return response.json()['id']


def planned(security, test_id):
    with security.db.transaction() as conn:
        return json.loads(conn.execute('SELECT plan_json FROM practice_tests WHERE id=?', (test_id,)).fetchone()[0])


def whole(client, security, says, how=lambda q: 'right', grade='3'):
    """All the parts. Returns their ids."""
    parts = []
    for _ in range(checkup.PARTS):
        parts.append(start(client, grade))
        says(client, security, parts[-1], how)
    return parts


def home(client):
    return client.get('/api/practice/kid/home').json()


def on_grade_page(client, grade='3'):
    return client.get(f'/api/practice/kid/topics?grade={grade}').json()['checkUp']


def page(client, child):
    """The parent's Tests page for the child's own grade."""
    return parent(client, child).json()


def test_steps_back_on_which_these_tests_rest():
    assert TOPICS[BUILT]['stepBack'] == ROOT and {ROOT, BUILT} <= set(GRADE_3)


# ------------------------------------------------------------------ taking it

def test_a_whole_grade_in_four_parts_that_each_count_at_once(family, security_context, says):
    child, client = family
    assert home(client)['checkUp'] == {'grade': '3', 'label': 'Grade 3'}
    assert on_grade_page(client) == {'state': 'start', 'part': 1, 'parts': 4, 'left': 10}
    first = start(client)
    view = client.get(f'/api/practice/kid/tests/{first}').json()
    assert (view['part'], view['parts'], view['position'], view['total']) == (1, 4, 1, 10)
    send_answer(client, first, 1, answer=solve(question_now(security_context, first)))
    # Left half way through a part: the same part opens again, from the home, from the grade's page or by starting it.
    assert start(client) == first
    assert home(client)['card'] == {'kind': 'resume', 'testId': first, 'topic': 'Show what you know', 'left': 9, 'part': 1, 'parts': 4} and home(client)['checkUp'] is None
    assert on_grade_page(client) == {'state': 'open', 'part': 1, 'parts': 4, 'left': 9}
    for path in ('results', 'answers'):
        assert client.get(f'/api/practice/kid/tests/{first}/{path}').status_code == 409

    says(client, security_context, first)
    done = results(client, first)
    # Between parts a child hears how far along they are, and nothing about how it is going.
    assert done['kind'] == 'grade' and done['checkUp'] == {'grade': '3', 'label': 'Grade 3', 'part': 1, 'parts': 4, 'done': False, 'over': False, 'lessons': [], 'units': [], 'earlier': []}
    assert (done['score'], done['total'], done['learnNext'], done['game'], done['more']) == (0, 0, None, None, None)
    assert client.get(f'/api/practice/kid/tests/{first}/answers').status_code == 409
    assert home(client)['card'] == {'kind': 'checkup', 'grade': '3', 'topic': 'Show what you know', 'part': 2, 'parts': 4}
    assert on_grade_page(client) == {'state': 'open', 'part': 2, 'parts': 4, 'left': 10}
    asked = planned(security_context, first)
    picker(client); unlock(client)
    seen = skill_on_map(client, child, bank.question(asked['questions'][0])['skill'])
    assert seen['status'] == 'unassessed' and [(one['right'], one['asked']) for one in seen['practiceTests']] == [(1, 1)]   # seen, too soon to say

    select_child(client, child['id'])
    for _ in range(3):
        last = start(client)
        says(client, security_context, last)
    done = results(client, last)
    assert done['checkUp']['done'] is True and (done['score'], done['total']) == (len(GRADE_3), len(GRADE_3))
    assert [topic['state'] for unit in done['checkUp']['units'] for topic in unit['topics']] == ['know'] * len(GRADE_3) and done['checkUp']['earlier'] == []
    after = bank.next_topic(GRADE_3[-1])
    assert done['learnNext'] == after['name'] and done['more']['topicId'] == after['id'] and after['grade'] == '4'
    assert results(client, first)['checkUp'] == done['checkUp']   # an older part leads to the same page
    answers = client.get(f'/api/practice/kid/tests/{last}/answers').json()['answers']
    assert [row['position'] for row in answers] == list(range(1, 41))
    assert home(client)['card'] == {'kind': 'start'} and home(client)['checkUp'] is None   # done, so it is not brought up again for a while
    page_now = on_grade_page(client)
    assert page_now['state'] == 'done' and (page_now['known'], page_now['topics'], page_now['testId']) == (len(GRADE_3), len(GRADE_3), last)


def test_every_topic_is_asked_no_puzzle_comes_twice_and_right_ones_become_on_track(family, security_context, says):
    child, client = family
    parts = whole(client, security_context, says)
    plans = [planned(security_context, part) for part in parts]
    questions, topics = [q for plan in plans for q in plan['questions']], Counter(topic for plan in plans for topic in plan['topics'])
    assert len(set(questions)) == 40 and set(topics) == set(GRADE_3) and max(topics.values()) == 2
    for plan in plans:
        assert plan['topics'] == sorted(plan['topics'], key=lambda topic: TOPICS[topic]['order'])
    # The first part already touches most of the grade's units.
    assert len({TOPICS[topic]['unit'] for topic in plans[0]['topics']}) >= 7
    picker(client); unlock(client)
    marks = Counter(skill['status'] for skill in client.get(f"/api/parent/dashboard/{child['id']}").json()['skills'] if skill['practiceTests'])
    assert marks['on_track'] >= 9 and set(marks) == {'on_track', 'unassessed'}


@pytest.mark.parametrize('grade', bank.GRADES)
@pytest.mark.parametrize('kind', ['right', 'wrong', 'not_learned', 'mixed', 'halves'])
def test_every_grade_always_has_ten_different_puzzles_for_the_next_part(grade, kind):
    for number in (1, 2):
        rows = []
        for part in range(1, checkup.PARTS + 1):
            topics = checkup.choose(grade, rows, checkup.PARTS + 1 - part)
            picked = [checkup.ask(topic, rows, number) for topic in topics]
            assert len(set(topics)) == 10 and len({q['id'] for q in picked}) == 10 and not {q['id'] for q in picked} & {row['question_id'] for row in rows}
            for index, (topic, question) in enumerate(zip(topics, picked)):
                result = kind if kind not in ('mixed', 'halves') else ('right', 'wrong', 'not_learned')[(index * part + number) % 3] if kind == 'mixed' else ('right', 'wrong')[index % 2]
                rows.append(dict(topic_id=topic, skill_id=question['skill'], question_id=question['id'], result=result))
        mine = {topic for topic in TOPICS if TOPICS[topic]['grade'] == grade}
        if kind == 'right':
            assert mine == {row['topic_id'] for row in rows}
        # No topic after this grade is ever asked.
        assert max(TOPICS[row['topic_id']]['order'] for row in rows) <= max(TOPICS[topic]['order'] for topic in mine)


# ------------------------------------------------------------------ what a miss does

def test_one_slip_is_looked_at_again_and_settles_nothing(family, security_context, says):
    child, client = family
    first, slipped = start(client), []
    topic = planned(security_context, first)['topics'][3]

    def one_slip(q):
        if q['topic'] == topic and not slipped:
            slipped.append(q)
        return 'wrong' if slipped and q['id'] == slipped[0]['id'] else 'right'
    says(client, security_context, first, one_slip)
    second = start(client)
    plan = planned(security_context, second)
    again = bank.question(plan['questions'][plan['topics'].index(topic)])
    assert again['id'] != slipped[0]['id'] and again['skill'] == slipped[0]['skill']   # another puzzle on the same skill
    for part in (second, None, None):
        says(client, security_context, part or start(client), one_slip)
    done = results(client, second)
    states = {line['id']: line['state'] for unit in done['checkUp']['units'] for line in unit['topics']}
    assert states.pop(topic) == 'almost' and set(states.values()) == {'know'}
    assert done['score'] == len(GRADE_3) - 1 and done['learnNext'] == TOPICS[topic]['name']
    picker(client); unlock(client)
    assert skill_on_map(client, child, again['skill'])['status'] == 'check_again'


def test_a_topic_missed_twice_leads_back_to_where_the_trouble_starts(family, security_context, says):
    child, client = family
    how = lambda q: 'wrong' if q['topic'] in (ROOT, BUILT) else 'right'
    parts = whole(client, security_context, says, how)
    done = results(client, parts[-1])
    states = {line['id']: line['state'] for unit in done['checkUp']['units'] for line in unit['topics']}
    assert states[ROOT] == states[BUILT] == 'learn'
    assert done['learnNext'] == TOPICS[ROOT]['name'] and done['more']['topicId'] == ROOT   # the earlier one comes first
    picker(client); unlock(client)
    skill = next(q['skill'] for q in bank._topic_file(BUILT)['spot'])
    assert skill_on_map(client, child, skill)['status'] == 'needs_support'   # two misses, in two parts


def test_trouble_that_starts_in_the_grade_before_is_found(family, security_context, says):
    _, client = family
    topic = next(t for t in GRADE_3 if TOPICS[t]['stepBack'] and TOPICS[TOPICS[t]['stepBack']]['grade'] == '2')
    before = TOPICS[topic]['stepBack']
    done = results(client, whole(client, security_context, says, lambda q: 'wrong' if q['topic'] in (topic, before) else 'right')[-1])
    assert done['checkUp']['earlier'] == [{'id': before, 'name': TOPICS[before]['name'], 'state': 'learn', 'grade': 'Grade 2'}]
    assert done['learnNext'] == TOPICS[before]['name'] and done['more']['topicId'] == before
    assert done['total'] == len(GRADE_3)   # the score is about the grade itself


def test_a_grade_that_is_too_hard_goes_back_instead_of_on(family, security_context, says):
    _, client = family
    parts = whole(client, security_context, says, lambda q: 'new' if TOPICS[q['topic']]['grade'] == '3' else 'right')
    asked = Counter(TOPICS[topic]['grade'] for part in parts for topic in planned(security_context, part)['topics'])
    done = results(client, parts[-1])
    assert asked['2'] >= 8 and asked['3'] <= 30 and done['score'] == 0
    assert {line['state'] for unit in done['checkUp']['units'] for line in unit['topics']} <= {'new', None} and {line['state'] for line in done['checkUp']['earlier']} == {'know'}


# ------------------------------------------------------------------ leaving it, and coming back

def test_other_puzzles_can_be_done_in_between_and_a_part_left_for_them_is_asked_again(family, security_context, says, clock):
    _, client = family
    says(client, security_context, start(client))
    half = start(client)
    send_answer(client, half, 1, notLearned=True)
    asked = mutate(client, 'POST', '/api/practice/kid/tests', json={'kind': 'topic', 'topicId': ROOT})
    assert asked.status_code == 409 and asked.json()['error']['message'] == 'Finish Show what you know first, or start this one?'
    other = begin(client, ROOT, replace=True)
    assert client.get(f'/api/practice/kid/tests/{half}').json()['error']['code'] == 'practice_dropped'
    blocked = mutate(client, 'POST', '/api/practice/kid/tests', json={'kind': 'grade', 'grade': '3'})
    assert blocked.status_code == 409 and TOPICS[ROOT]['name'] in blocked.json()['error']['message']
    says(client, security_context, other)
    assert on_grade_page(client) == {'state': 'open', 'part': 2, 'parts': 4, 'left': 10}   # part 1 still counts
    again = start(client)
    assert again != half and client.get(f'/api/practice/kid/tests/{again}').json()['part'] == 2
    says(client, security_context, again)
    # The home stops bringing it up after a week, the grade's page does not.
    clock.advance(8 * DAY)
    assert home(client)['card']['kind'] != 'checkup' and on_grade_page(client)['part'] == 3
    # After a long time it starts over, with the other puzzles.
    with security_context.db.transaction() as conn:
        conn.execute('UPDATE practice_checkups SET updated_at=updated_at-?', (40 * DAY,))
    assert on_grade_page(client)['state'] == 'start'
    fresh = start(client)
    assert client.get(f'/api/practice/kid/tests/{fresh}').json()['part'] == 1
    with security_context.db.transaction() as conn:
        assert [tuple(row) for row in conn.execute('SELECT state,set_number FROM practice_checkups ORDER BY created_at')] == [('dropped', 1), ('open', 2)]


def test_a_second_check_up_asks_other_puzzles(family, security_context, says, clock):
    _, client = family
    first = [q for part in whole(client, security_context, says) for q in planned(security_context, part)['questions']]
    clock.advance(DAY)
    second = [q for part in whole(client, security_context, says) for q in planned(security_context, part)['questions']]
    assert not set(first) & set(second)


def test_grades_without_questions_and_bad_requests_are_turned_away(family, security_context):
    child, client = family
    for bad in ({'kind': 'grade'}, {'kind': 'grade', 'grade': '8'}, {'kind': 'grade', 'grade': '3', 'topicId': ROOT}, {'kind': 'grade', 'topicId': ROOT}):
        assert mutate(client, 'POST', '/api/practice/kid/tests', json=bad).status_code in (400, 404), bad
    with security_context.db.transaction() as conn:
        conn.execute("UPDATE kid_profiles SET grade='9' WHERE id=?", (child['id'],))
    assert home(client) == {'card': None, 'sent': [], 'checkUp': None}


# ------------------------------------------------------------------ lessons and games

def test_lessons_follow_the_real_gaps_with_the_root_first(family, security_context, lessons_on, says, monkeypatch, clock):
    child, client = family
    from backend.lessons import jobs

    async def nothing(*args, **kwargs):
        return 0
    monkeypatch.setattr(jobs, 'drain', nothing)
    monkeypatch.setattr(check, 'missed', lambda q, a: {'problem': '4 × 5 =', 'kid_answer': '9', 'answer': '20'})   # the saved answers are right ones, marked wrong
    # Topics that end in a lesson, missed every time they come up.
    missed = [ROOT, BUILT, '3.OA.A.3', '3.NBT.A.2']
    parts = whole(client, security_context, says, lambda q: 'wrong' if q['topic'] in missed else 'right')

    def made():
        with security_context.db.transaction() as conn:
            return [(row['part'], TOPICS[bank.skills()[skill]['topic']]['id']) for row in conn.execute("SELECT * FROM practice_tests WHERE checkup_id IS NOT NULL ORDER BY part")
                    if (skill := json.loads(row['result_json']).get('lessonSkill'))]
    lessons = made()
    assert len(lessons) == checkup.LESSONS and len({topic for _, topic in lessons}) == checkup.LESSONS and {topic for _, topic in lessons} <= set(missed)
    with security_context.db.transaction() as conn:
        # Two are made today, like for any practice, and the third is kept for tomorrow.
        waiting = [row['outcome_json'] for row in conn.execute('SELECT outcome_json FROM lesson_jobs')]
        assert len(waiting) == 3 and sum(value is not None for value in waiting) == 1
        # Each opens on a puzzle the child really missed on that skill.
        for part, topic in lessons:
            found = followup.findings(conn, child['id'], parts[part - 1])
            assert any(item['ref'].startswith(f'{parts[part - 1]}:') and not item['open_ok'] for item in found['items']), topic
    shown = results(client, parts[-1])['checkUp']['lessons']
    assert [lesson['state'] for lesson in shown].count('building') == 2 and [lesson['state'] for lesson in shown].count('tomorrow') == 1
    picker(client); unlock(client)
    seen = parent(client, child, f'/{parts[0]}').json()
    assert sum(skill['lesson'] is not None for skill in seen['doing']['skills']) == 3


def test_one_lesson_is_on_its_way_before_the_end_once_a_gap_is_sure(family, security_context, lessons_on, says, monkeypatch):
    _, client = family
    from backend.lessons import jobs

    async def nothing(*args, **kwargs):
        return 0
    monkeypatch.setattr(jobs, 'drain', nothing)
    first = start(client)
    wrong = set(planned(security_context, first)['topics'][:5])
    how = lambda q: 'wrong' if q['topic'] in wrong else 'right'
    says(client, security_context, first, how)
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM lesson_jobs').fetchone()[0] == 0   # one miss each: nothing is sure yet
    says(client, security_context, start(client), how)
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM lesson_jobs').fetchone()[0] == 1


def test_a_check_up_without_a_sure_gap_still_gives_one_lesson(family, security_context, lessons_on, says, monkeypatch):
    _, client = family
    from backend.lessons import jobs

    async def nothing(*args, **kwargs):
        return 0
    monkeypatch.setattr(jobs, 'drain', nothing)
    whole(client, security_context, says, lambda q: 'new' if q['topic'] in ('3.OA.A.3', '3.NBT.A.2') else 'right')
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM lesson_jobs').fetchone()[0] == 1


def test_a_real_lesson_comes_out_of_it_and_leads_back(family, security_context, lessons_on, says, monkeypatch):
    child, client = family
    adapter = stand_ins()
    monkeypatch.setattr(check, 'missed', lambda q, a: {'problem': 'Area of a 5 by 3 rectangle =', 'kid_answer': '16', 'answer': '15'})
    parts = whole(client, security_context, says, lambda q: 'wrong' if q['topic'] == '3.OA.A.3' else 'right')
    done = results(client, parts[-1])
    lesson, = done['checkUp']['lessons']
    assert lesson['state'] == 'ready' and lesson['topic'] == TOPICS['3.OA.A.3']['name'] and adapter.calls.count('write') >= 1 and child['firstName'] not in json.dumps(adapter.sent)
    view = client.get(f"/api/lessons/kid/{lesson['id']}").json()
    assert view['practiceTestId'] in parts and results(client, view['practiceTestId'])['checkUp']['done'] is True
    picker(client); unlock(client)
    history = client.get(f"/api/lessons/parent/{child['id']}/history").json()['lessons'][0]
    assert parent(client, child, f"/{history['practiceTestId']}").json()['kind'] == 'grade'   # "From a practice test" opens the whole check-up


def test_games_follow_what_was_missed_after_any_part(family, security_context, games_on, says):
    child, client = family
    skill = next(q['skill'] for q in bank._topic_file(ROOT)['spot'])
    store(security_context, status='approved', subskill=skill)
    how = lambda q: 'wrong' if q['topic'] == ROOT else 'right'
    for _ in range(checkup.PARTS):
        last = start(client)
        says(client, security_context, last, how)
        if any(row == ROOT for row in planned(security_context, last)['topics']):
            break
    listed = client.get('/api/games/kid/practice').json()['items']
    assert [item['targetSkill']['id'] for item in listed] == [skill]   # offered at once, before the check-up is done
    assert results(client, last)['partGame']['skillId'] == skill and results(client, last)['game'] is None
    while not results(client, last)['checkUp']['done']:
        last = start(client)
        says(client, security_context, last, how)
    assert results(client, last)['game'] == {'skillId': skill, 'title': "Froggy's Bridge", 'topic': TOPICS[ROOT]['name']}


def test_the_next_day_a_missed_topic_comes_back(family, security_context, says, clock):
    _, client = family
    whole(client, security_context, says, lambda q: 'wrong' if q['topic'] == ROOT else 'right')
    clock.advance(DAY)
    assert home(client)['card'] == {'kind': 'again', 'topicId': ROOT, 'topic': TOPICS[ROOT]['name']}


# ------------------------------------------------------------------ the parent

def send(client, child, **body):
    return mutate(client, 'POST', f"/api/practice/parent/{child['id']}/tests", json=body)


def test_a_parent_sends_it_follows_it_and_reads_it(family, security_context, says):
    child, client = family
    picker(client); unlock(client)
    row = page(client, child)['checkUp']
    assert row == {'title': 'Grade 3 check-up', 'topics': len(GRADE_3), 'parts': 4, 'total': 40, 'id': None, 'sentByParent': False, 'answered': 0}
    sent = send(client, child, grade='3').json()['id']
    assert send(client, child, grade='3').json()['id'] == sent and page(client, child)['waiting'] == 1
    for bad in ({}, {'grade': '3', 'unitId': '3-1'}, {'grade': '9'}):
        assert send(client, child, **bad).status_code in (400, 404)
    assert parent(client, child, f'/{sent}').status_code == 409   # nothing to read yet

    select_child(client, child['id'])
    begin(client)   # the child's own puzzles wait beside it
    assert home(client)['sent'] == [{'id': sent, 'unit': 'Grade 3', 'grade': '3', 'left': 10, 'part': 1, 'parts': 4}]
    first = start(client)
    assert home(client)['card']['kind'] == 'resume' and home(client)['card']['topic'] != 'Show what you know'
    for position in (1, 2, 3):
        send_answer(client, first, position, notLearned=True)
    picker(client); unlock(client)
    assert page(client, child)['checkUp']['answered'] == 3 and page(client, child)['finished'] == []
    select_child(client, child['id'])
    says(client, security_context, first)
    assert home(client)['sent'] == [{'id': sent, 'unit': 'Grade 3', 'grade': '3', 'left': 10, 'part': 2, 'parts': 4}]

    picker(client); unlock(client)
    listed = page(client, child)
    assert listed['checkUp']['answered'] == 10 and listed['finishedTotal'] == 1
    assert listed['finished'][0] | {'finishedAt': 0} == {'id': sent, 'title': 'Grade 3 check-up', 'score': 7, 'total': 10, 'finishedAt': 0, 'sentByParent': True, 'parts': {'done': 1, 'of': 4, 'over': False}}
    so_far = parent(client, child, f'/{sent}').json()
    assert so_far['checkUp']['part'] == 1 and so_far['checkUp']['over'] is False and len(so_far['answers']) == 10 and len(so_far['doing']['skills']) == 3
    assert sum(len(unit['topics']) for unit in so_far['checkUp']['units']) == len(GRADE_3)
    select_child(client, child['id'])
    for _ in range(3):
        says(client, security_context, start(client), lambda q: 'wrong' if q['topic'] == ROOT else 'right')
    picker(client); unlock(client)
    listed = page(client, child)
    assert listed['finishedTotal'] == 1 and listed['finished'][0]['parts'] == {'done': 4, 'of': 4, 'over': True} and listed['checkUp']['id'] is None and listed['waiting'] == 0
    read = parent(client, child, f'/{sent}').json()
    assert read['title'] == 'Grade 3 check-up' and len(read['answers']) == 40 and read['score'] == listed['finished'][0]['score'] and read['sentByParent'] is True
    # Every skill it asked about links back to this one page.
    asked = [skill for skill in client.get(f"/api/parent/dashboard/{child['id']}").json()['skills'] if skill['practiceTests']]
    assert {one['testId'] for skill in asked for one in skill['practiceTests']} == {sent} and len(asked) >= len(GRADE_3) - 1
    assert mutate(client, 'POST', f"/api/practice/parent/{child['id']}/tests/{sent}/take-back").status_code == 409


def test_taking_it_back_ends_it_and_keeps_the_finished_parts(family, security_context, says):
    child, client = family
    picker(client); unlock(client)
    sent = send(client, child, grade='3').json()['id']
    select_child(client, child['id'])
    first = start(client)
    says(client, security_context, first)
    half = start(client)
    picker(client); unlock(client)
    assert mutate(client, 'POST', f"/api/practice/parent/{child['id']}/tests/{sent}/take-back").json() == {'ok': True}
    assert page(client, child)['checkUp']['id'] is None and page(client, child)['finished'][0]['parts'] == {'done': 1, 'of': 4, 'over': True}
    select_child(client, child['id'])
    assert client.get(f'/api/practice/kid/tests/{half}').json()['error']['code'] == 'practice_taken_back'
    assert home(client)['sent'] == [] and results(client, first)['checkUp']['over'] is True
    assert on_grade_page(client)['state'] == 'start' and client.get(f'/api/practice/kid/tests/{start(client)}').json()['part'] == 1


def test_one_a_parent_sent_waits_as_long_as_it_takes_but_one_left_half_way_ends(family, security_context, says):
    child, client = family
    picker(client); unlock(client)
    sent = send(client, child, grade='3').json()['id']
    later = lambda: conn.execute('UPDATE practice_checkups SET updated_at=updated_at-?', (50 * DAY,))
    with security_context.db.transaction() as conn:
        later()
    assert page(client, child)['checkUp']['id'] == sent and page(client, child)['waiting'] == 1
    select_child(client, child['id'])
    assert [(one['grade'], one['part'], one['left']) for one in home(client)['sent']] == [('3', 1, 10)]
    says(client, security_context, start(client))
    assert home(client)['sent'][0]['part'] == 2
    with security_context.db.transaction() as conn:
        later()
    assert home(client)['sent'] == [] and on_grade_page(client)['state'] == 'start'
    picker(client); unlock(client)
    seen = page(client, child)
    assert seen['checkUp']['id'] is None and seen['waiting'] == 0 and seen['finished'][0]['parts']['done'] == 1
    assert send(client, child, grade='3').json()['id'] != sent   # it can be sent again


def test_one_the_child_started_is_the_same_one_and_cannot_be_taken_back(family, security_context, says):
    child, client = family
    says(client, security_context, start(client))
    picker(client); unlock(client)
    row = page(client, child)['checkUp']
    assert row['id'] and row['sentByParent'] is False and row['answered'] == 10 and page(client, child)['waiting'] == 0
    assert send(client, child, grade='3').json()['id'] == row['id']
    assert mutate(client, 'POST', f"/api/practice/parent/{child['id']}/tests/{row['id']}/take-back").status_code == 409


def test_only_its_own_child_and_parent_get_in(family, security_context, says):
    child, client = family
    first = start(client)
    says(client, security_context, first)
    picker(client); unlock(client)
    mine = page(client, child)['checkUp']['id']
    sibling = create_child(client, name='Sam').json()
    assert parent(client, sibling, f'/{mine}').status_code == 404 and parent(client, sibling).json()['checkUp']['id'] is None
    assert mutate(client, 'POST', f"/api/practice/parent/{sibling['id']}/tests/{mine}/take-back").status_code == 404
    select_child(client, sibling['id'])
    assert client.get(f'/api/practice/kid/tests/{first}/results').status_code == 404 and on_grade_page(client)['state'] == 'start'
    picker(client)
    with security_context.db.transaction() as conn:
        conn.execute('DELETE FROM kid_profiles WHERE id=?', (child['id'],))
        for table in ('practice_checkups', 'practice_tests', 'practice_answers'):
            assert conn.execute(f'SELECT COUNT(*) FROM {table}').fetchone()[0] == 0, table


# ------------------------------------------------------------------ the tables

def test_finished_sets_and_their_lessons_survive_the_new_kind(tmp_path):
    database = database_before(tmp_path, '022_root_checks.sql')
    with database.transaction() as conn:
        conn.execute("INSERT INTO accounts(id,email,password_hash,created_at) VALUES('a1','parent@example.com','x',1)")
        conn.execute("INSERT INTO kid_profiles VALUES('k1','a1','Alex','3','fox',1)")
        for name, kind, state, sent in (('t1', 'topic', 'finished', 0), ('t2', 'spot', 'open', 0), ('t3', 'unit', 'waiting', 1)):
            conn.execute("INSERT INTO practice_tests(id,kid_id,kind,grade,topic_id,unit_id,set_number,sent_by_parent,state,plan_json,score,result_json,created_at,finished_at) VALUES(?,'k1',?,'3','3.NF.A.1',?,1,?,?,'{}',7,'{}',2,3)",
                         (name, kind, '3-1' if kind == 'unit' else None, sent, state))
        conn.execute("INSERT INTO practice_answers VALUES('t1',1,'q','{}','3.NF.A.1','3.NF.A.1-1','null','right',3)")
        conn.execute("INSERT INTO lesson_jobs(id,kid_id,practice_test_id,status,created_at,updated_at) VALUES('j1','k1','t1','queued',4,4)")
        before = {table: [dict(row) for row in conn.execute(f'SELECT * FROM {table}')] for table in ('practice_tests', 'practice_answers', 'lesson_jobs')}
    database.migrate()
    conn = database.connect()
    try:
        for table, rows in before.items():
            assert [{key: row[key] for key in rows[0]} for row in map(dict, conn.execute(f'SELECT * FROM {table}'))] == rows, table
        assert conn.execute('PRAGMA foreign_key_check').fetchall() == []
        conn.execute("INSERT INTO practice_checkups(id,kid_id,grade,set_number,state,created_at,updated_at) VALUES('c1','k1','3',1,'open',5,5)")
        row = "INSERT INTO practice_tests(id,kid_id,kind,grade,checkup_id,part,set_number,sent_by_parent,state,plan_json,created_at) VALUES(?,'k1',?,'3',?,?,1,1,'open','{}',5)"
        conn.execute(row, ('p1', 'grade', 'c1', 1))
        for bad in (('p2', 'grade', 'c1', 1), ('p3', 'grade', None, None), ('p4', 'topic', 'c1', 2), ('p5', 'grade', 'c1', None), ('p6', 'grade', 'nope', 1)):   # a part is there once, and only in a check-up
            with pytest.raises(sqlite3.IntegrityError):
                conn.execute(row, bad)
        with pytest.raises(sqlite3.IntegrityError):   # one at a time for a grade
            conn.execute("INSERT INTO practice_checkups(id,kid_id,grade,set_number,state,created_at,updated_at) VALUES('c2','k1','3',1,'waiting',5,5)")
        conn.execute("DELETE FROM kid_profiles WHERE id='k1'")
        assert [conn.execute(f'SELECT COUNT(*) FROM {table}').fetchone()[0] for table in ('practice_checkups', 'practice_tests', 'practice_answers', 'lesson_jobs')] == [0, 0, 0, 0]
    finally:
        conn.close()
