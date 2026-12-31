"""Before a lesson starts, the child sees which problem it is about, what they said, and what went wrong (lookback.py)."""
import json
import re
import sqlite3

import pytest

from backend.lessons import lookback, need
from backend.practice import bank

DAY = 1798650000   # Dec 30, 2026
QUESTIONS = [question for topic in bank.topics() for number in range(1, bank.practice_sets(topic) + 1) for question in bank.practice_set(topic, number)]


def practice(question, kept, result='wrong', source=None, **more):
    """The look back for a lesson made from puzzle 3 of a finished set."""
    db = sqlite3.connect(':memory:')
    db.row_factory = sqlite3.Row
    db.executescript('CREATE TABLE practice_tests(id,kid_id,kind,topic_id,unit_id,finished_at); CREATE TABLE practice_answers(test_id,position,question_json,answer_json,result);')
    db.execute("INSERT INTO practice_tests VALUES ('t','k','topic',?,NULL,?)", (question['topic'], DAY))
    db.execute("INSERT INTO practice_answers VALUES ('t',3,?,?,?)", (json.dumps(question), json.dumps(kept), result))
    script = {'source': {'label': 'Puzzle 3 from your practice', 'problem': 'as the lesson says it', 'kid_answer': 'x', 'answer': 'y', **(source or {})}, 'facts': []}
    return lookback.recap(db, {'practice_test_id': 't', 'kid_id': 'k', 'problem_id': more.get('ref', 't:3'), 'upload_id': None}, script)


def page(problem, said, answer, fact='', work=None, choices=(), source=None):
    """The look back for a lesson made from one problem on an uploaded page."""
    db = sqlite3.connect(':memory:')
    db.row_factory = sqlite3.Row
    db.executescript('CREATE TABLE homework_uploads(id,created_at); CREATE TABLE homework_problems(id,kid_id,extraction_json);')
    db.execute("INSERT INTO homework_uploads VALUES ('u',?)", (DAY,))
    read = {'question': {'text': problem}, 'student_work': {'steps': [{'text': step} for step in work or []]}, 'answer_choices': [{'label': {'text': a}, 'text': {'text': b}} for a, b in choices]}
    db.execute("INSERT INTO homework_problems VALUES ('p','k',?)", (json.dumps(read),))
    script = {'source': {'label': 'Number 4 from your page', 'problem': 'shorter', 'kid_answer': said, 'answer': answer, **(source or {})}, 'facts': [fact] if fact else []}
    return lookback.recap(db, {'practice_test_id': None, 'kid_id': 'k', 'problem_id': 'p', 'upload_id': 'u'}, script)


def puzzle(kind, wanted=lambda question: True):
    return next(q for q in QUESTIONS if q['element'] == kind and wanted(q))


def test_a_puzzle_is_shown_with_what_the_child_typed_and_where_it_was_from():
    question = puzzle('number_tiles', lambda q: q['check'] == 'number' and len(q['right']) == 1 and q['right'][0] == '36')
    seen = practice(question, ['987'])
    assert seen['from'] == f"{bank.topics()[question['topic']]['name']}, Dec\u00a030"
    assert seen['said'] == '987' and seen['what'] == 'That is much too big. Let’s find out why.'
    assert '36' not in seen['what'] and seen['problem'] != 'as the lesson says it'


def test_a_known_mistake_is_named_in_a_childs_words():
    seen = page('9 x 5 = ?', '14', '45', '9 × 5 = 45', work=['9 + 5', '14'])
    assert seen['what'] == 'It looks like you added. This one needs multiplying.'
    assert seen['steps'] == ['9 + 5'] and seen['problem'] == '9 x 5 = ?' and seen['from'] == 'Dec\u00a030'
    assert page('A shop has 20 pens and sells 5, then 3 more. How many are left?', '15', '12', '20 - 5 - 3 = 12')['what'] == 'It looks like you left out the 3. This one needs every number.'


def test_an_unknown_mistake_says_only_what_can_be_seen():
    assert lookback.seen('63', '36') == 'So close! It looks like the digits switched places.'
    assert lookback.seen('38', '36').startswith('That is a little too big.') and lookback.seen('30', '36').startswith('That is too small.')
    for said, answer in (('blue', 'red'), ('-4', '4'), ('4', '-4'), ('1/2', '0.5'), ('3', '0')):
        assert lookback.seen(said, answer) == 'That is not it yet. Let’s find out why.'


def test_right_and_unanswered_problems_are_never_called_a_mistake():
    assert page('9 x 5 = ?', '45', '45', source={'right': True})['what'].startswith('You got this one right!')
    blank = page('9 x 5 = ?', '', '45', source={'open': True})
    assert blank['said'] == '' and blank['steps'] == [] and blank['what'] == 'Let’s work this one out together.'
    fresh = practice(puzzle('number_tiles'), ['1'], source={'open': True, 'problem': '4 + 5'}, ref='t:start1')
    assert fresh['problem'] == '4 + 5' and fresh['said'] == '' and 'new one' in fresh['what']


def test_a_letter_is_shown_with_what_it_stands_for():
    seen = page('Which is bigger?', 'B', 'A', choices=[('A', '3/4'), ('B', '1/4')])
    assert seen['choices'] == ['A 3/4', 'B 1/4'] and seen['said'] == 'B 1/4'


def test_cards_say_which_one_and_how_many_were_right():
    pairs = puzzle('match_pairs', lambda q: len(q['right']) == 3 and not any(card.get('picture') for card in q['setup']['left']))
    keys = list(pairs['right'])
    swapped = {**pairs['right'], keys[0]: pairs['right'][keys[1]]}
    assert practice(pairs, swapped)['what'] == 'These two do not go together. You got 2 of the 3 right.'
    tap = puzzle('tap_all', lambda q: len(q['right']) > 1 and not any(card.get('picture') for card in q['setup']['cards']))
    left_out = practice(tap, tap['right'][1:])
    assert left_out['said'] == '' and re.fullmatch(r'You left out “.+”, and it belongs\.', left_out['what'])
    order = puzzle('put_in_order', lambda q: len(q['right']) == 4)
    assert practice(order, [order['right'][1], order['right'][0], *order['right'][2:]])['what'] == 'You put 4 in a row, and 2 of them need to move.'


def test_a_picture_is_inside_the_page_never_a_link_and_never_put_into_words():
    shapes = puzzle('sort_bins', lambda q: any(card.get('picture') for card in q['setup']['cards']))
    first = next(iter(shapes['right']))
    other = next(box['id'] for box in shapes['setup']['bins'] if box['id'] != shapes['right'][first])
    seen = practice(shapes, {**shapes['right'], first: other})
    assert seen['picture'].startswith('data:image/svg+xml;base64,') and shapes['prompt'].split('?')[0] in seen['problem']
    assert next(card for card in shapes['setup']['cards'] if card['id'] == first)['pictureNote'] not in seen['problem']
    assert lookback._picture('../../secrets.svg') is None and lookback._picture('pictures/none-like-this.svg') is None


def test_every_mistake_code_can_name_has_plain_words_for_a_child():
    named = set(need._LABELS)
    assert not named - set(lookback._WHAT) - {'left_an_amount_out', 'two_sides_only'}
    for line in [*lookback._WHAT.values(), lookback.known(('two_sides_only', ''))]:
        assert '—' not in line and line.endswith('.') and len(line) <= 120 and not re.search(r'\d', line)


@pytest.mark.parametrize('kind', sorted({q['element'] for q in QUESTIONS}))
def test_every_kind_of_puzzle_can_be_looked_back_at(kind):
    """An answer kept in a shape nobody expected must not stop a lesson from opening."""
    question = puzzle(kind)
    for kept in (question['right'], None, [], {}, ['zzz'], {'zzz': 'zzz'}):
        try:
            seen = practice(question, kept)
        except Exception as error:   # noqa: BLE001
            pytest.fail(f'{kind} with {kept!r}: {error!r}')
        assert seen['what'] and seen['problem']
