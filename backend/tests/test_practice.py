"""Practice puzzles: the bank is sound, answers are checked on the server, and a finished set feeds the skill map, one lesson and one game."""
import json
from fractions import Fraction
from itertools import cycle, permutations

import pytest

from backend.accounts.database import ROOT
from backend.gap.catalog import DEFAULT_CATALOG
from backend.practice import answers, bank, check, followup, service
from backend.tests.account_helpers import create_child, mutate, picker, select_child, setup_pin, signup, unlock
from backend.tests.test_games import games_on, store  # noqa: F401  (fixtures and helpers)
from backend.tests.test_lessons import FakeAdapter, family, lessons_on, no_stand_ins_left_behind, stand_ins  # noqa: F401

DAY = 86_400
TOPIC = '3.OA.A.3'      # its second skill is the one the stand-in lesson teaches
SKILL = '3.OA.A.3-2'


def everything():
    for topic in bank.topics():
        entry = json.loads((bank.DATA / 'questions' / f'{topic}.json').read_text())
        yield from entry['practice']
        yield from entry['spot']
    for unit in bank.units():
        yield from json.loads((bank.DATA / 'units' / f'{unit}.json').read_text())


def solve(q):
    """An answer the element would save for the listed right one."""
    right = q['right']
    if q['element'] == 'fraction_bar' and q['check'] == 'number':
        part = Fraction(right[0])
        cuts = next(c for c in q['setup']['cuts'] if (part * c).denominator == 1)
        return {'cuts': cuts, 'colored': int(part * cuts)}
    if q['check'] == 'one of':
        return right[0]
    if q['check'] != 'number':
        return right
    # A question that asks for a decimal is only right when it is written as one.
    return [str(float(Fraction(item))) if q.get('accept') == 'decimal' else str(item) for item in right]


def question_now(security, test_id):
    with security.db.transaction() as conn:
        test = conn.execute('SELECT * FROM practice_tests WHERE id=?', (test_id,)).fetchone()
        done = conn.execute('SELECT COUNT(*) FROM practice_answers WHERE test_id=?', (test_id,)).fetchone()[0]
    return service._question(test, json.loads(test['plan_json']), done + 1)


WRONG = {   # a wrong answer that the element could really send, for the elements the tests below miss on purpose
    'array': lambda q: [1, 1] if check.is_right(q, [1, 1]) is False else [1, 2],
    'share': lambda q: {'each': [q['setup']['total']] + [0] * (len(q['right']['each']) - 1), 'left': 0},
    'number_tiles': lambda q: ['999999'] * len(q['setup']['boxes']),
    'match_pairs': lambda q: dict(zip(q['right'], [*list(q['right'].values())[1:], list(q['right'].values())[0]])),
    'card_drop': lambda q: next(list(p) for p in permutations([c['id'] for c in q['setup']['cards']], q['setup']['blanks']) if not check.is_right(q, list(p))),
}


def begin(client, topic=TOPIC, **more):
    response = mutate(client, 'POST', '/api/practice/kid/tests', json={'kind': 'topic', 'topicId': topic, **more})
    assert response.status_code == 200, response.text
    return response.json()['id']


def send_answer(client, test_id, position, **body):
    return mutate(client, 'POST', f'/api/practice/kid/tests/{test_id}/answers', json={'position': position, **body})


def play(client, security, test_id, how=lambda q: 'right'):
    """Answer all that is left. `how` says right, wrong or new for each question. Returns the last reply."""
    client.get(f'/api/practice/kid/tests/{test_id}')
    while True:
        view = client.get(f'/api/practice/kid/tests/{test_id}').json()
        if view['finished']:
            return view
        q = question_now(security, test_id)
        kind = how(q)
        body = {'notLearned': True} if kind == 'new' else {'answer': solve(q) if kind == 'right' else WRONG[q['element']](q)}
        response = send_answer(client, test_id, view['position'], **body)
        assert response.status_code == 200, (q['id'], response.text)


def results(client, test_id):
    response = client.get(f'/api/practice/kid/tests/{test_id}/results')
    assert response.status_code == 200, response.text
    return response.json()


def skill_on_map(client, child, skill=SKILL):
    return next(item for item in client.get(f"/api/parent/dashboard/{child['id']}").json()['skills'] if item['id'] == skill)


# ------------------------------------------------------------------ the bank

def test_the_whole_bank_is_there_and_every_listed_answer_is_marked_right():
    known = {row['subskill_id'] for row in json.loads(DEFAULT_CATALOG.read_text())}
    ids, pictures, elements = set(), set(), set()
    for q in everything():
        assert q['id'] not in ids and q['skill'] in known and q['skill'] in bank.skills() and q['topic'] in bank.topics(), q['id']
        ids.add(q['id'])
        elements.add(q['element'])
        pictures.update(filter(None, [q.get('picture'), *(c.get('picture') for cards in ('cards', 'left', 'right') for c in q['setup'].get(cards, []) if isinstance(c, dict))]))
        assert bank.question(q['id']) == q
        kept = answers.accept(q, solve(q))
        assert check.is_right(q, kept) is True, q['id']
        assert check.in_words(q, kept), q['id']
        shown = bank.public(q)
        assert not {'right', 'check', 'answerShown', 'pictureNote', 'skill', 'topic'} & set(shown), q['id']
    assert (len(ids), len(bank.topics()), len(bank.units()), len(elements)) == (10_188, 214, 66, 38)
    on_disk = {f'pictures/{path.name}' for path in (ROOT / 'public' / 'practice' / 'pictures').glob('*.svg')}
    assert pictures <= on_disk and len(on_disk) == 1204
    assert set(bank.starters()) == set(bank.skills())


def test_every_sliding_board_has_a_stop_at_its_right_answer():
    """A marker that only stops at 20 and 40 can't show 30, however well a child works it out."""
    stuck = []
    for q in everything():
        s, right, kind = q['setup'], q['right'][0] if q['check'] == 'one of' else q['right'], q['element']
        n = lambda value: Fraction(str(value))
        if kind in ('number_line', 'cards_on_line'):
            spots = [right[0]] if kind == 'number_line' else right.values()
            at, most = [(n(spot) - n(s['from'])) / n(s['step']) for spot in spots], (n(s['to']) - n(s['from'])) / n(s['step'])
        elif kind == 'double_line':
            # The board adds a stop halfway when the question asks about one.
            each = (n(s['ask']) / n(s['top']['step'])).denominator
            at, most = [n(right[0]) / n(s['bottom']['step']) * each], (s['marks'] - 1) * each
            assert each <= 2, q['id']
        elif kind == 'ruler':
            at, most = [n(right[0]) / n(s['step'])], None
        elif kind in ('angle', 'fold_line', 'fill_to'):
            at, most = [(n(right if kind == 'fold_line' else right[0]) - n(s['start'])) / n(s['step'])], None
        elif kind == 'clock':
            at, most = [Fraction(int(right.split(':')[1]) - int(s['start'].split(':')[1]), s['minuteStep'])], None
        elif kind == 'bar_graph':
            at, most = [(n(high) - n(s['start'][name])) / n(s['step']) for name, high in right.items()], None
        else:
            continue
        if any(stop.denominator != 1 or (most is not None and not 0 <= stop <= most) for stop in at):
            stuck.append(q['id'])
    assert stuck == []


def test_every_topic_unit_and_find_my_spot_row_gives_ten():
    for topic in bank.topics():
        for number in range(1, bank.practice_sets(topic) + 1):
            assert len({q['id'] for q in bank.practice_set(topic, number)}) == 10, topic
        assert {bank.spot_question(topic, 1)['set'], bank.spot_question(topic, 2)['set']} == {1, 2}
        back = bank.topics()[topic].get('stepBack')
        assert back is None or back in bank.topics()
    for unit in bank.units():
        assert all(len(bank.unit_set(unit, number)) == 10 for number in (1, 2)), unit
    rows = [*bank.spot_rows()['fromTopic'].values(), *bank.spot_rows()['notSure'].values()]
    assert len(rows) == 222 and all(len(row) == 10 and set(row) <= set(bank.topics()) for row in rows)


def test_a_set_with_a_question_taken_out_is_filled_from_the_last_set(monkeypatch):
    full = bank.practice_set(TOPIC, 1)
    held = {'practice': [{**q, 'off': q['id'] == full[3]['id']} for q in bank._topic_file(TOPIC)['practice']], 'spot': []}
    monkeypatch.setattr(bank, '_topic_file', lambda topic: held)
    short = bank.practice_set(TOPIC, 1)
    assert len(short) == 10 and full[3]['id'] not in {q['id'] for q in short} and short[-1]['set'] == bank.practice_sets(TOPIC)


def test_answers_that_an_element_could_not_send_are_turned_away():
    by_element = {}
    for q in everything():
        by_element.setdefault(q['element'], q)
    for q in by_element.values():
        for junk in (None, 5, 'x' * 30, [], {}, ['nope'], {'a': 1}, [[1]], [None], {'cuts': 'a', 'colored': 1}, True, [True, True]):
            if q['element'] == 'fold_line' and junk == 5:
                continue   # a line turned 5 degrees is an answer
            with pytest.raises((ValueError, answers.Unreadable)):
                answers.accept(q, junk)
    tiles = by_element['number_tiles']
    for unread in ('3/', '1..2', '/', '-', '.'):
        with pytest.raises(answers.Unreadable):
            answers.accept(tiles, [unread])


def test_a_half_can_be_written_four_ways():
    q = {'element': 'number_tiles', 'check': 'number', 'right': ['1/2'], 'setup': {'boxes': [{'before': '', 'after': ''}]}}
    assert all(check.is_right(q, [text]) for text in ('1/2', '2/4', '0.5', '.5')) and check.is_right({**q, 'right': ['-4']}, ['-4'])
    assert check.is_right({**q, 'accept': 'decimal'}, ['1/2']) is False and check.is_right({**q, 'accept': 'fraction'}, ['0.5']) is False


# ------------------------------------------------------------------ taking a set

def test_ten_puzzles_are_saved_one_by_one_and_nothing_gives_the_answer_away(family, security_context):
    child, client = family
    assert client.get('/api/practice/kid/home').json() == {'card': {'kind': 'start'}, 'sent': [], 'checkUp': {'grade': '3', 'label': 'Grade 3'}}
    grade = client.get('/api/practice/kid/topics?grade=3').json()
    assert client.get('/api/practice/kid/topics').json()['yourGrade'] == '3' and grade['label'] and grade['unfinished'] is None
    assert any(topic['id'] == TOPIC and topic['score'] is None for unit in grade['units'] for topic in unit['topics'])

    test_id = begin(client)
    for position in range(1, 4):
        raw = client.get(f'/api/practice/kid/tests/{test_id}')
        view, q = raw.json(), question_now(security_context, test_id)
        assert view['position'] == position and view['total'] == 10 and view['question']['prompt'] == q['prompt']
        assert not {'right', 'check', 'answerShown', 'pictureNote'} & set(view['question'])
        reply = send_answer(client, test_id, position, answer=solve(q) if position % 2 else WRONG[q['element']](q)).json()
        assert reply['position'] == position + 1 and set(reply) == {'id', 'finished', 'position', 'total', 'grade', 'question'}   # never right or wrong
    # Sent twice, or from a second device: the first answer wins and the next puzzle comes back.
    assert send_answer(client, test_id, 3, notLearned=True).json()['position'] == 4
    assert send_answer(client, test_id, 9, notLearned=True).json()['position'] == 4
    assert client.get('/api/practice/kid/home').json()['card'] == {'kind': 'resume', 'testId': test_id, 'topic': bank.topics()[TOPIC]['name'], 'left': 7}
    assert begin(client) == test_id   # the same topic opens the half done set
    for path in ('results', 'answers'):
        assert client.get(f'/api/practice/kid/tests/{test_id}/{path}').status_code == 409
    assert play(client, security_context, test_id)['finished'] is True
    done = results(client, test_id)
    assert done['score'] == 9 and done['topic'] == bank.topics()[TOPIC]['name'] and done['more'] == {'topicId': TOPIC, 'topic': done['topic'], 'easier': False}
    mine = client.get(f'/api/practice/kid/tests/{test_id}/answers').json()['answers']
    assert [row['result'] for row in mine] == ['right', 'wrong', *['right'] * 8] and all(row['answer'] and row['said'] for row in mine)
    scores = client.get('/api/practice/kid/topics?grade=3').json()
    assert next(t['score'] for u in scores['units'] for t in u['topics'] if t['id'] == TOPIC) == 9


def test_a_number_that_cannot_be_read_stays_on_the_puzzle_and_junk_is_refused(family, security_context):
    _, client = family
    test_id = begin(client, '3.OA.C.7')
    while question_now(security_context, test_id)['element'] != 'number_tiles':
        view = client.get(f'/api/practice/kid/tests/{test_id}').json()
        send_answer(client, test_id, view['position'], notLearned=True)
    position = client.get(f'/api/practice/kid/tests/{test_id}').json()['position']
    unread = send_answer(client, test_id, position, answer=['3/'])
    assert unread.status_code == 422 and unread.json()['error'] == {'code': 'check_number', 'message': 'Check your number.'}
    for junk in ({'answer': 'x' * 9000}, {'answer': {'a': [1]}}, {}, {'answer': ['1', '2', '3']}):
        assert send_answer(client, test_id, position, **junk).status_code == 400
    assert client.get(f'/api/practice/kid/tests/{test_id}').json()['position'] == position


def test_starting_something_else_asks_first_and_dropped_puzzles_count_for_nothing(family, security_context):
    child, client = family
    first = begin(client)
    q = question_now(security_context, first)
    send_answer(client, first, 1, answer=WRONG[q['element']](q))
    asked = mutate(client, 'POST', '/api/practice/kid/tests', json={'kind': 'topic', 'topicId': '3.NF.A.1'})
    assert asked.status_code == 409 and asked.json()['error']['code'] == 'practice_unfinished' and bank.topics()[TOPIC]['name'] in asked.json()['error']['message']
    assert client.get('/api/practice/kid/topics?grade=3').json()['unfinished']['id'] == first
    second = begin(client, '3.NF.A.1', replace=True)
    assert second != first and client.get(f'/api/practice/kid/tests/{first}').json()['error']['code'] == 'practice_dropped'
    picker(client); unlock(client)
    assert skill_on_map(client, child, q['skill'])['status'] == 'unassessed'
    for bad in ({'kind': 'topic'}, {'kind': 'topic', 'topicId': 'nope'}, {'kind': 'spot'}, {'kind': 'spot', 'topicId': TOPIC, 'grade': '3'}, {'kind': 'spot', 'grade': '9'}):
        assert mutate(client, 'POST', '/api/practice/kid/tests', json=bad).status_code in (400, 403, 404)


def test_sets_come_in_order_and_start_again_after_the_last(family, security_context):
    _, client = family
    seen = []
    for _ in range(bank.practice_sets(TOPIC) + 1):
        test_id = begin(client)
        with security_context.db.transaction() as conn:
            seen.append(json.loads(conn.execute('SELECT plan_json FROM practice_tests WHERE id=?', (test_id,)).fetchone()[0])['questions'])
        play(client, security_context, test_id)
    assert seen[0] == seen[-1] and len({q for ids in seen[:-1] for q in ids}) == 10 * bank.practice_sets(TOPIC)


def test_older_children_have_no_practice_card(family, security_context):
    child, client = family
    with security_context.db.transaction() as conn:
        conn.execute("UPDATE kid_profiles SET grade='9' WHERE id=?", (child['id'],))
    assert client.get('/api/practice/kid/home').json() == {'card': None, 'sent': [], 'checkUp': None}


def test_a_child_who_moves_to_grade_8_can_still_finish_the_puzzles_left_half_done(family, security_context):
    child, client = family
    test_id = begin(client)
    send_answer(client, test_id, 1, notLearned=True)
    with security_context.db.transaction() as conn:
        conn.execute("UPDATE kid_profiles SET grade='8' WHERE id=?", (child['id'],))
    # The way back is on their home, and "Finish these first, or start this one?" gets its two buttons from it.
    resume = {'kind': 'resume', 'testId': test_id, 'topic': bank.topics()[TOPIC]['name'], 'left': 9}
    assert client.get('/api/practice/kid/home').json()['card'] == resume
    other = mutate(client, 'POST', '/api/practice/kid/tests', json={'kind': 'topic', 'topicId': '3.NF.A.1'})
    assert other.status_code == 409 and other.json()['error']['code'] == 'practice_unfinished'
    play(client, security_context, test_id)
    # Finished: the home of an older child has no practice card, as before.
    assert client.get('/api/practice/kid/home').json()['card'] is None


# ------------------------------------------------------------------ Find my spot

def topics_of(security, test_id):
    with security.db.transaction() as conn:
        return json.loads(conn.execute('SELECT plan_json FROM practice_tests WHERE id=?', (test_id,)).fetchone()[0])


def test_find_my_spot_steps_back_after_a_miss_and_stays_at_ten(family, security_context):
    _, client = family
    test_id = mutate(client, 'POST', '/api/practice/kid/tests', json={'kind': 'spot', 'topicId': '3.NF.A.3'}).json()['id']
    row = bank.spot_rows()['fromTopic']['3.NF.A.3']
    assert topics_of(security_context, test_id) == {'topics': row, 'back': 0}
    send_answer(client, test_id, 1, notLearned=True)
    plan = topics_of(security_context, test_id)
    assert plan['topics'][1] == bank.topics()[row[0]]['stepBack'] and len(plan['topics']) == 10 and plan['back'] == 1
    play(client, security_context, test_id, lambda q: 'new')
    plan = topics_of(security_context, test_id)
    assert plan['back'] <= 4 and len(plan['topics']) == len(set(plan['topics'])) == 10
    done = results(client, test_id)
    first_missed = min(plan['topics'], key=lambda topic: bank.topics()[topic]['order'])
    assert done['score'] == 0 and done['knows'] == [] and done['learnNext'] == bank.topics()[first_missed]['name'] and done['more']['topicId'] == first_missed and done['topic'] == 'Find my spot'


def spot(client, grade='3'):
    return mutate(client, 'POST', '/api/practice/kid/tests', json={'kind': 'spot', 'grade': grade}).json()['id']


def test_one_slip_in_find_my_spot_is_asked_about_again_and_changes_nothing(family, security_context):
    child, client = family
    test_id, row = spot(client), bank.spot_rows()['notSure']['3']
    slipped = []

    def one_slip(q):
        if q['topic'] == row[1] and not slipped:
            slipped.append(q['id'])
            return 'wrong'
        return 'right'
    play(client, security_context, test_id, one_slip)
    plan, done = topics_of(security_context, test_id), results(client, test_id)
    assert plan == {'topics': [row[0], row[1], row[1], *row[2:9]], 'back': 0}
    with security_context.db.transaction() as conn:
        asked = [r[0] for r in conn.execute('SELECT question_id FROM practice_answers WHERE test_id=? ORDER BY position', (test_id,))]
    assert len(set(asked)) == 10   # the second look is a different puzzle
    # Nothing to go back to: the next topic is the one after the last, not the one with the slip.
    assert done['score'] == 9 and done['learnNext'] == bank.next_topic(row[8])['name'] and bank.topics()[row[1]]['name'] not in done['knows']
    picker(client); unlock(client)
    marks = {skill['status'] for skill in client.get(f"/api/parent/dashboard/{child['id']}").json()['skills']}
    assert 'needs_support' not in marks


def test_two_misses_on_a_topic_step_back_and_a_miss_on_the_last_puzzle_names_that_topic(family, security_context):
    _, client = family
    test_id, row = spot(client), bank.spot_rows()['notSure']['3']
    play(client, security_context, test_id, lambda q: 'wrong' if q['topic'] == row[4] else 'right')
    plan = topics_of(security_context, test_id)
    assert plan['topics'][4:7] == [row[4], row[4], bank.topics()[row[4]]['stepBack']] and plan['back'] == 1
    assert results(client, test_id)['learnNext'] == bank.topics()[row[4]]['name']
    grade, row = next((grade, row) for grade, row in bank.spot_rows()['notSure'].items() if bank.spot_question(row[9], 1)['element'] in WRONG)
    again = spot(client, grade)
    play(client, security_context, again, lambda q: 'wrong' if q['topic'] == row[9] else 'right')
    done = results(client, again)
    assert done['learnNext'] == bank.topics()[row[9]]['name'] == done['more']['topic']


def test_going_back_moves_up_a_topic_that_is_waiting_and_skips_ones_already_asked():
    topics = bank.topics()
    here = next(t for t in topics.values() if t.get('stepBack') and topics[t['stepBack']].get('stepBack'))
    one, two = here['stepBack'], topics[here['stepBack']]['stepBack']
    rest = [t for t in topics if t not in (here['id'], one, two)][:9]
    moved = service._go_back({'topics': [here['id'], *rest[:4], one, *rest[4:8]], 'back': 0}, 1)
    assert moved['topics'] == [here['id'], one, *rest[:4], *rest[4:8]] and moved['back'] == 1        # already waiting: nothing drops off
    skipped = service._go_back({'topics': [one, here['id'], *rest[:8]], 'back': 0}, 2)
    assert skipped['topics'] == [one, here['id'], two, *rest[:7]]                                     # already asked: its own easier topic
    assert service._go_back({'topics': [here['id'], *rest], 'back': 4}, 1) == {'topics': [here['id'], *rest], 'back': 4}
    assert service._go_back({'topics': [*rest, here['id']], 'back': 0}, 10)['back'] == 0


def test_find_my_spot_with_nothing_missed_names_the_next_topic(family, security_context):
    _, client = family
    test_id = mutate(client, 'POST', '/api/practice/kid/tests', json={'kind': 'spot', 'grade': '7'}).json()['id']
    play(client, security_context, test_id)
    done, last = results(client, test_id), bank.spot_rows()['notSure']['7'][-1]
    after = bank.next_topic(last)
    assert done['score'] == 10 and len(done['knows']) == 10 and done['learnNext'] == (after['name'] if after else None) and done['lesson'] is None
    # Even at the very end of the bank there is something to do next: a topic of the grade it did not ask about.
    assert done['more']['topicId'] == after['id'] if after else bank.topics()[done['more']['topicId']]['grade'] == '7' and done['more']['topic'] not in done['knows']
    again = mutate(client, 'POST', '/api/practice/kid/tests', json={'kind': 'spot', 'grade': '7'}).json()['id']
    with security_context.db.transaction() as conn:
        assert [row[0] for row in conn.execute('SELECT set_number FROM practice_tests ORDER BY created_at,rowid')] == [1, 2] and again


# ------------------------------------------------------------------ the loop

def miss(skill=SKILL):
    return lambda q: 'wrong' if q['skill'] == skill else 'right'


def test_a_miss_marks_the_skill_and_two_clean_days_close_it(family, security_context, clock):
    child, client = family
    first = begin(client)
    play(client, security_context, first, miss())
    picker(client); unlock(client)
    skill = skill_on_map(client, child)
    asked = sum(q['skill'] == SKILL for q in bank.practice_set(TOPIC, 1))
    assert skill['status'] == 'needs_support' and skill['basis'] == 'work'
    assert skill['practiceTests'] == [{'testId': first, 'at': clock.now(), 'right': 0, 'asked': asked, 'notLearned': 0}] and skill['practiceNoticed']['testId'] == first
    others = [q['skill'] for q in bank.practice_set(TOPIC, 1) if q['skill'] != SKILL]
    # One right answer is too little to call a skill on track.
    assert others and all(skill_on_map(client, child, other)['status'] == ('on_track' if others.count(other) > 1 else 'unassessed') for other in others)

    select_child(client, child['id'])
    assert client.get('/api/practice/kid/home').json()['card'] == {'kind': 'start'}   # not on the same day
    for day in (1, 2):
        clock.advance(DAY)
        assert client.get('/api/practice/kid/home').json()['card'] == {'kind': 'again', 'topicId': TOPIC, 'topic': bank.topics()[TOPIC]['name']}
        test_id = begin(client)
        assert question_now(security_context, test_id)['set'] == day + 1
        assert sum(q['skill'] == SKILL for q in bank.practice_set(TOPIC, day + 1)) >= 2
        play(client, security_context, test_id)
    clock.advance(DAY)
    assert client.get('/api/practice/kid/home').json()['card'] == {'kind': 'start'}
    picker(client); unlock(client)
    closed = skill_on_map(client, child)
    assert closed['status'] == 'on_track' and closed['closedGap'] is True and len(closed['practiceTests']) == 3


def test_not_learned_yet_shows_on_the_map_as_new_to_them_and_still_picks_the_focus(family, security_context):
    child, client = family
    test_id = begin(client)
    play(client, security_context, test_id, lambda q: 'new')
    done = results(client, test_id)
    assert done['score'] == 0 and done['more']['topicId'] == (bank.topics()[TOPIC]['stepBack'] or TOPIC)
    mine = client.get(f'/api/practice/kid/tests/{test_id}/answers').json()['answers']
    assert all(row['result'] == 'not_learned' and row['said'] is None and row['answer'] for row in mine)
    picker(client); unlock(client)
    for name in {q['skill'] for q in bank.practice_set(TOPIC, 1)}:
        skill, asked = skill_on_map(client, child, name), sum(q['skill'] == name for q in bank.practice_set(TOPIC, 1))
        assert skill['status'] == 'new_to_them'
        assert [(one['right'], one['asked'], one['notLearned']) for one in skill['practiceTests']] == [(0, asked, asked)]
    seen = client.get(f"/api/practice/parent/{child['id']}/tests/{test_id}").json()
    assert seen['doing']['skills'][0]['status'] == 'new_to_them' and seen['doing']['checkAgainAt'] is None


def test_saying_half_are_new_leaves_a_real_gap_open(family, security_context, clock):
    child, client = family
    play(client, security_context, begin(client), miss())

    for _ in range(3):
        clock.advance(DAY)
        assert client.get('/api/practice/kid/home').json()['card']['kind'] == 'again'
        turns = cycle(['right', 'new'])
        play(client, security_context, begin(client), lambda q: next(turns) if q['skill'] == SKILL else 'right')
    picker(client); unlock(client)
    skill = skill_on_map(client, child)
    assert skill['status'] == 'needs_support' and skill['closedGap'] is False and skill['shownDays'] == 0


def test_one_miss_is_checked_again_and_brings_the_topic_back_the_next_day(family, security_context, clock):
    child, client = family
    missed = []

    def one_slip(q):
        if q['skill'] == SKILL and not missed:
            missed.append(q['id'])
            return 'wrong'
        return 'right'
    test_id = begin(client)
    play(client, security_context, test_id, one_slip)
    assert results(client, test_id)['score'] == 9
    picker(client); unlock(client)
    assert skill_on_map(client, child)['status'] == 'check_again'
    seen = client.get(f"/api/practice/parent/{child['id']}/tests/{test_id}").json()
    assert seen['doing']['skills'][0]['status'] == 'check_again' and seen['doing']['checkAgainAt'] == clock.now() + DAY
    select_child(client, child['id'])
    clock.advance(DAY)
    assert client.get('/api/practice/kid/home').json()['card'] == {'kind': 'again', 'topicId': TOPIC, 'topic': bank.topics()[TOPIC]['name']}
    play(client, security_context, begin(client), lambda q: 'right')
    clock.advance(DAY)
    assert client.get('/api/practice/kid/home').json()['card'] == {'kind': 'start'}
    picker(client); unlock(client)
    assert skill_on_map(client, child)['status'] == 'on_track'


def test_a_puzzle_counts_once_a_day_and_again_when_its_set_comes_round_later(family, security_context, clock):
    child, client = family
    play(client, security_context, begin(client), miss())
    for _ in range(bank.practice_sets(TOPIC) - 1):
        play(client, security_context, begin(client), miss())
    for _ in range(2):   # the same sets again, all right, on two later days
        clock.advance(DAY)
        repeat = begin(client)
        play(client, security_context, repeat, lambda q: 'right')
    picker(client); unlock(client)
    assert skill_on_map(client, child)['status'] == 'on_track'


def test_the_settings_decide_how_many_misses_mark_a_skill():
    from dataclasses import replace
    from backend.gap.config import CONFIG
    from backend.gap.reducer import reduce_state
    events = [dict(seq=1, source='practice_test', eligible=True, correctness='incorrect', fingerprint='a', group='t', created_at=1.0),
              dict(seq=2, source='practice_test', eligible=True, correctness='correct', fingerprint='b', group='t', created_at=1.0)]
    assert reduce_state(None, events)[0]['status'] == 'check_again'
    assert reduce_state(None, events, config=replace(CONFIG, misses_for_support=1))[0]['status'] == 'needs_support'
    assert reduce_state(None, [{**event, 'source': 'practice'} for event in events])[0]['status'] == 'unassessed'   # the retired activities still never count


def test_skills_from_another_grade_show_on_the_map(family, security_context):
    child, client = family
    play(client, security_context, begin(client, '5.NF.A.1'), lambda q: 'right')
    picker(client); unlock(client)
    assert all(skill_on_map(client, child, skill)['status'] == 'on_track' for skill in {q['skill'] for q in bank.practice_set('5.NF.A.1', 1)})


def test_the_game_is_on_the_focus_skill_for_a_child_who_never_uploaded(family, security_context, games_on):
    child, client = family
    store(security_context, status='approved', subskill=SKILL)
    test_id = begin(client)
    play(client, security_context, test_id, miss())
    game = results(client, test_id)['game']
    assert game == {'skillId': SKILL, 'title': "Froggy's Bridge", 'topic': bank.topics()[TOPIC]['name']}
    listed = client.get('/api/games/kid/practice').json()['items']
    assert [item['targetSkill']['id'] for item in listed] == [SKILL]
    run = mutate(client, 'POST', '/api/games/kid/start', json={'subskillId': SKILL, 'idempotencyKey': 'practice-1'})
    assert run.status_code == 200 and run.json()['uploadId'] is None
    assert mutate(client, 'POST', '/api/games/kid/start', json={'subskillId': '5.NF.A.1-1', 'idempotencyKey': 'practice-2'}).status_code == 404


def test_with_no_game_for_the_focus_skill_the_next_missed_skill_is_used(family, security_context, games_on):
    _, client = family
    other = next(q['skill'] for q in bank.practice_set(TOPIC, 1) if q['skill'] != SKILL)
    test_id = begin(client)
    play(client, security_context, test_id, lambda q: 'wrong' if q['skill'] == SKILL else 'new' if q['skill'] == other else 'right')
    assert results(client, test_id)['game'] is None
    store(security_context, status='approved', subskill=other)
    assert results(client, test_id)['game']['skillId'] == other


def teach_the_stand_in(monkeypatch):
    # The stand-in lesson works out the area of a 5 by 3 rectangle, so the miss is told as that problem.
    monkeypatch.setattr(check, 'missed', lambda q, a: {'problem': 'Area of a 5 by 3 rectangle =', 'kid_answer': '16', 'answer': '15'})


def test_one_lesson_is_made_from_the_miss_and_shows_everywhere(family, security_context, lessons_on, monkeypatch, clock):
    child, client = family
    adapter = stand_ins()
    teach_the_stand_in(monkeypatch)
    test_id = begin(client)
    play(client, security_context, test_id, miss())
    assert adapter.calls == ['key', 'write', 'review'] and child['firstName'] not in json.dumps(adapter.sent)
    assert 'practice puzzles' in adapter.sent[1]['brief']['practice'] and adapter.sent[1]['brief']['skill']['subskill_id'] == SKILL
    lesson = results(client, test_id)['lesson']
    assert lesson['state'] == 'ready' and lesson['topic'] == bank.topics()[TOPIC]['name']
    view = client.get(f"/api/lessons/kid/{lesson['id']}").json()
    assert view['uploadId'] is None and view['practiceTestId'] == test_id and view['skillId'] == SKILL and view['problem'].startswith('Puzzle ')
    assert [item['id'] for item in client.get('/api/lessons/kid/practice').json()['items']] == [lesson['id']]
    assert client.get(f"/api/lessons/kid/{lesson['id']}/frame").status_code == 200

    # Another set missing the same skill, before that lesson is watched, shows the same lesson and makes no new one.
    second = begin(client)
    play(client, security_context, second, miss())
    assert results(client, second)['lesson']['id'] == lesson['id'] and adapter.calls == ['key', 'write', 'review']

    picker(client); unlock(client)
    made = client.get(f"/api/lessons/parent/{child['id']}/history").json()['lessons']
    assert len(made) == 1 and made[0]['practiceTestId'] == test_id and made[0]['practicedAt'] and made[0]['uploadId'] is None
    assert skill_on_map(client, child)['lessons'] == [{'id': lesson['id'], 'title': view['title'], 'watchedAt': None}]
    seen = client.get(f"/api/practice/parent/{child['id']}/tests/{test_id}").json()
    assert seen['doing']['lesson'] == {'state': 'ready', 'id': lesson['id'], 'watchedAt': None} and seen['doing']['checkAgainAt'] == clock.now() + DAY
    # Taking the child away takes the lesson with it.
    with security_context.db.transaction() as conn:
        conn.execute("UPDATE sessions SET active_kid_profile_id=NULL")
        conn.execute('DELETE FROM kid_profiles WHERE id=?', (child['id'],))
        for table in ('practice_tests', 'practice_answers', 'lessons', 'lesson_jobs', 'lesson_audio'):
            assert conn.execute(f'SELECT COUNT(*) FROM {table}').fetchone()[0] == 0, table


def test_a_child_who_only_said_not_learned_gets_a_problem_worked_from_the_start(family, security_context, lessons_on, monkeypatch):
    _, client = family
    monkeypatch.setitem(bank.starters(), SKILL, [{'problem': 'Area of a 5 by 3 rectangle =', 'answer': '15'}])
    script = json.loads((ROOT / 'backend/lessons/engine/lessons/area-inside.json').read_text())
    adapter = stand_ins(FakeAdapter(scripts=[script] * 4))
    test_id = begin(client)
    play(client, security_context, test_id, lambda q: 'new' if q['skill'] == SKILL else 'right')
    brief = next(sent['brief'] for sent in adapter.sent if isinstance(sent, dict))
    assert brief['mode'] == 'from_start' and brief['item']['kid_answer'] == '' and 'has not seen this problem' in brief['practice']


def test_asking_twice_about_one_skill_brings_the_next_example(family, security_context, monkeypatch):
    child, client = family
    test_id = begin(client)
    with security_context.db.transaction() as conn:
        conn.execute("UPDATE practice_tests SET state='finished',result_json=? WHERE id=?", (json.dumps({'lessonSkill': SKILL}), test_id))
        order = lambda: [item['ref'].rpartition(':start')[2] for item in followup.findings(conn, child['id'], test_id)['items'] if ':start' in item['ref']]

        def had(number, at):
            conn.execute("INSERT INTO lessons(id,kid_id,practice_test_id,problem_id,subskill_id,title,lesson_json,kit_js,frame_version,message_token,model,prompt_version,voice,report_json,created_at) "
                         "VALUES(?,?,?,?,?,'t','{}','','1',?,'m','1','','{}',?)", (f'l{at}', child['id'], test_id, f'{test_id}:start{number}', SKILL, f'token{at}', at))
        assert order() == ['1', '2', '3']
        had(1, 1)
        assert order() == ['2', '3', '1']
        had(2, 2)
        assert order() == ['3', '1', '2']
        had(3, 3)
        assert order() == ['1', '2', '3']


def test_a_lesson_is_held_back_when_its_answer_key_disagrees_with_the_bank(family, security_context, lessons_on, monkeypatch, capsys):
    _, client = family
    teach_the_stand_in(monkeypatch)
    monkeypatch.setitem(bank.starters(), SKILL, [{'problem': 'Area of a 5 by 3 rectangle =', 'answer': '15'}])
    adapter = stand_ins(FakeAdapter(answer='14', check='5 + 9 = 14'))
    test_id = begin(client)
    play(client, security_context, test_id, miss())
    assert adapter.calls == ['key', 'key'] and results(client, test_id)['lesson'] is None
    assert f'lesson answer_mismatch question=3.OA.A.3_set1_' in capsys.readouterr().out


def test_practice_gets_two_lessons_a_day_inside_the_familys_five(family, security_context, lessons_on, monkeypatch, clock):
    child, client = family
    from backend.lessons import jobs, library
    async def nothing(*args, **kwargs):
        return 0
    monkeypatch.setattr(jobs, 'drain', nothing)

    def finish_one(number):
        with security_context.db.transaction() as conn:
            row = conn.execute("SELECT id FROM lesson_jobs WHERE status='queued'").fetchone()
            if row:
                library.close_job(conn, row['id'], clock.now(), 'done', outcome={'code': 'built'})
            return conn.execute('SELECT COUNT(*) FROM lesson_jobs').fetchone()[0] == number

    for number, topic in enumerate((TOPIC, '3.NBT.A.2', '3.NBT.A.3'), 1):
        test_id = begin(client, topic)
        play(client, security_context, test_id, lambda q: 'new')
        # The third one is kept for the next day, and the child is told so instead of hearing nothing.
        lesson = results(client, test_id)['lesson']
        assert lesson['state'] == ('building' if number <= 2 else 'tomorrow') and lesson['id'] is None and lesson['topic'], topic
        if number <= 2:
            assert finish_one(number)
    with security_context.db.transaction() as conn:
        assert library.claim_next(conn, clock.now()) is None
    picker(client); unlock(client)
    assert client.get(f"/api/practice/parent/{child['id']}/tests/{test_id}").json()['doing']['lesson'] == {'state': 'tomorrow', 'id': None, 'watchedAt': None}
    select_child(client, child['id'])
    clock.advance(DAY)
    assert results(client, test_id)['lesson']['state'] == 'building'
    with security_context.db.transaction() as conn:
        assert library.claim_next(conn, clock.now())['practice_test_id'] == test_id


def test_with_lessons_off_nothing_mentions_one(family, security_context):
    child, client = family
    test_id = begin(client)
    play(client, security_context, test_id, miss())
    assert results(client, test_id)['lesson'] is None
    picker(client); unlock(client)
    assert client.get(f"/api/practice/parent/{child['id']}/tests/{test_id}").json()['doing']['lesson'] is None
    with security_context.db.transaction() as conn:
        assert conn.execute('SELECT COUNT(*) FROM lesson_jobs').fetchone()[0] == 0


# ------------------------------------------------------------------ the parent

def parent(client, child, path='', **kwargs):
    return client.get(f"/api/practice/parent/{child['id']}/tests{path}", **kwargs)


def give(client, child, unit):
    return mutate(client, 'POST', f"/api/practice/parent/{child['id']}/tests", json={'unitId': unit})


def test_a_parent_sends_a_unit_takes_it_back_and_sees_every_answer(family, security_context):
    child, client = family
    units = [unit for unit in bank.units() if unit.startswith('3-')]
    picker(client); unlock(client)
    page = parent(client, child).json()
    assert page['grade'] == '3' and [unit['id'] for unit in page['units']] == units and page['finished'] == [] and len(page['grades']) == 8
    assert parent(client, child, '?grade=K').json()['units'][0]['id'] == 'K-1' and parent(client, child, '?grade=9').status_code == 404
    sent = give(client, child, units[0]).json()['id']
    assert give(client, child, units[0]).json()['id'] == sent   # already waiting
    assert parent(client, child).json()['units'][0]['sentTestId'] == sent and [unit['answered'] for unit in parent(client, child).json()['units']] == [0] * len(units)
    for unit in units[1:5]:
        assert give(client, child, unit).status_code == 200
    full = give(client, child, 'K-1')
    assert full.status_code == 409 and full.json()['error']['message'] == 'Alex has 5 tests waiting.'
    back = parent(client, child).json()['units'][4]['sentTestId']
    assert mutate(client, 'POST', f"/api/practice/parent/{child['id']}/tests/{back}/take-back").json() == {'ok': True}

    select_child(client, child['id'])
    cards = client.get('/api/practice/kid/home').json()
    assert len(cards['sent']) == 4 and cards['sent'][-1] == {'id': sent, 'unit': bank.units()[units[0]]['name'], 'left': 10} and cards['card'] == {'kind': 'start'}
    assert client.get(f'/api/practice/kid/tests/{back}').json()['error'] == {'code': 'practice_taken_back', 'message': 'These puzzles were taken back.'}
    # The child's own puzzles and a parent's wait separately.
    begin(client)
    # The parent can see how far a test is while the child is still at it.
    half = cards['sent'][0]['id']
    for position in (1, 2, 3):
        assert mutate(client, 'POST', f'/api/practice/kid/tests/{half}/answers', json={'position': position, 'answer': None, 'notLearned': True}).status_code == 200
    picker(client); unlock(client)
    assert {unit['sentTestId']: unit['answered'] for unit in parent(client, child).json()['units'] if unit['sentTestId']}[half] == 3
    select_child(client, child['id'])
    play(client, security_context, sent, lambda q: 'new' if q['order'] == 1 else 'right')
    done = results(client, sent)
    assert done['kind'] == 'unit' and done['score'] == 9 and done['more'] is None

    picker(client); unlock(client)
    listed = parent(client, child).json()
    assert listed['finished'][0]['sentByParent'] is True and listed['units'][0]['sentTestId'] is None
    one = parent(client, child, f'/{sent}').json()
    assert one['title'] == bank.units()[units[0]]['name'] and sum(line['asked'] for line in one['topics']) == 10 and len(one['answers']) == 10
    assert mutate(client, 'POST', f"/api/practice/parent/{child['id']}/tests/{sent}/take-back").status_code == 409


def test_a_set_taken_back_while_the_child_is_inside_it(family, security_context):
    child, client = family
    picker(client); unlock(client)
    sent = give(client, child, '3-1').json()['id']
    select_child(client, child['id'])
    client.get(f'/api/practice/kid/tests/{sent}')
    with security_context.db.transaction() as conn:
        conn.execute("UPDATE practice_tests SET state='taken_back' WHERE id=?", (sent,))
    assert send_answer(client, sent, 1, notLearned=True).json()['error']['code'] == 'practice_taken_back'


def test_only_the_right_child_and_the_right_parent_get_in(family, security_context):
    child, client = family
    test_id = begin(client)
    play(client, security_context, test_id)
    kid_paths = [f'/api/practice/kid/tests/{test_id}', f'/api/practice/kid/tests/{test_id}/results', f'/api/practice/kid/tests/{test_id}/answers']
    # A child's session is not a parent's.
    assert parent(client, child).status_code == 403 and parent(client, child, f'/{test_id}').status_code == 403 and give(client, child, '3-1').status_code == 403
    picker(client)
    assert all(client.get(path).status_code == 403 for path in kid_paths)
    unlock(client)
    sibling = create_child(client, name='Sam').json()
    assert parent(client, sibling, f'/{test_id}').status_code == 404
    select_child(client, sibling['id'])
    assert all(client.get(path).status_code == 404 for path in kid_paths) and send_answer(client, test_id, 1, notLearned=True).status_code == 404
    # Another family, and nobody at all.
    from fastapi.testclient import TestClient
    from backend import main
    with TestClient(main.app) as stranger:
        assert stranger.get('/api/practice/kid/home').status_code == 401
        assert signup(stranger, email='other@example.com').status_code in (200, 201) and setup_pin(stranger).status_code == 200
        unlock(stranger)
        theirs = create_child(stranger, name='Noor').json()
        assert parent(stranger, child, f'/{test_id}').status_code == 404 and parent(stranger, child).status_code == 404
        select_child(stranger, theirs['id'])
        assert all(stranger.get(path).status_code == 404 for path in kid_paths)
    # No CSRF token, no change.
    assert client.post('/api/practice/kid/tests', json={'kind': 'topic', 'topicId': TOPIC}).status_code == 403
