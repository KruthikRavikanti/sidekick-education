"""Each puzzle is tied to the skill it asks for: a miss marks that skill on the parent's map, so a wrong one tells the
parent about something the child can do. These catch the kinds of wrong ties that can be seen without a teacher."""
import re
from collections import Counter

from backend.practice import bank
from backend.tests.test_practice import everything

BANK = list(everything())

# Skills about one operation and nothing else, and the skill to compare each with in its own topic.
ADD = {'K.OA.A.5-1', '1.OA.C.5-1', '1.OA.C.6-2', '1.OA.A.2-1', '1.NBT.C.5-1', '1.NBT.C.4-1', '1.NBT.C.4-2', '1.NBT.C.4-3', '2.OA.B.2-1', '2.NBT.B.5-1',
       '2.NBT.B.6-1', '2.NBT.B.7-1', '3.NBT.A.2-1', '4.NBT.B.4-1', '4.NF.C.5-2'}
SUBTRACT = {'K.OA.A.5-2', '1.OA.C.5-2', '1.OA.C.6-4', '1.NBT.C.5-2', '1.NBT.C.6-1', '1.NBT.C.6-2', '2.OA.B.2-2', '2.NBT.B.5-2', '2.NBT.B.7-2', '3.NBT.A.2-2', '4.NBT.B.4-2'}
MULTIPLY = {'3.OA.C.7-1', '3.OA.C.7-2', '3.OA.C.7-3', '3.OA.A.4-1', '3.NBT.A.3-1', '4.NBT.B.5-1', '4.NBT.B.5-2', '4.NF.B.4-2', '4.OA.A.2-1', '5.NBT.B.5-1', '5.NBT.B.7-2',
            '5.NF.B.4-2', '6.NS.B.3-2', '7.NS.A.2-1'}
DIVIDE = {'3.OA.C.7-4', '3.OA.A.4-2', '4.NBT.B.6-1', '4.OA.A.2-2', '5.NBT.B.6-1', '5.NBT.B.7-3', '5.NF.B.7-1', '5.NF.B.7-2', '6.NS.B.2-1', '6.NS.B.3-3', '6.NS.A.1-2', '7.NS.A.2-2'}
SIGNS = {   # how a puzzle says which one it wants, in a sign between two numbers or in words
    '+': r'[\d})?_] ?\+ ?[\d({?_]|\b(?:forward|more than|and gets|and get|and find|adding|add)\b',
    '−': r'[\d})?_] ?− ?[\d({?_]|\b(?:back|less than|take away|took|gives? away|gave|lost|loses?|used|spent|cut off)\b',
    '×': r'[\d})?_] ?× ?[\d({?_]|\b(?:times as many as|multiply)\b',
    '÷': r'[\d})?_] ?÷ ?[\d({?_]|\b(?:how many times|shared?)\b',
}
ONLY = {**dict.fromkeys(ADD, '+'), **dict.fromkeys(SUBTRACT, '−'), **dict.fromkeys(MULTIPLY, '×'), **dict.fromkeys(DIVIDE, '÷')}


def work(q):
    """The words that say what to do: the question, its line, and the cards to work out, one entry for each."""
    setup = q['setup']
    cards = setup['left'] if q['element'] == 'match_pairs' else setup['cards'] if q['element'] in ('tap_all', 'put_in_order', 'sort_bins') else []
    return [q['prompt'], setup.get('line') or '', ' '.join(setup.get('slots') or []), *(card.get('text') or '' for card in cards)]


def signs(q):
    """How often each operation is asked for."""
    return Counter(sign for text in work(q) for sign, says in SIGNS.items() if re.search(says, text))


def test_a_puzzle_that_only_adds_is_not_tied_to_subtracting_or_the_other_way_round():
    off = {q['id']: (q['prompt'], bank.skills()[q['skill']]['name']) for q in BANK if q['skill'] in ONLY and signs(q) and not signs(q)[ONLY[q['skill']]]}
    assert off == {}


def test_a_puzzle_that_mixes_operations_is_tied_to_the_one_it_asks_for_most():
    off = [(q['id'], q['prompt'], dict(signs(q))) for q in BANK if q['skill'] in ONLY and 'adding back' not in q['prompt'] and 2 * signs(q)[ONLY[q['skill']]] < signs(q).total()]
    assert off == []


def test_ten_more_and_a_hundred_more_are_told_apart():
    off = []
    for q in BANK:
        if q['skill'] not in ('2.NBT.B.8-1', '2.NBT.B.8-2'):
            continue
        text = ' ; '.join(work(q))
        tens, hundreds = (len(re.findall(rf'[+−] {n}\b|\b{n} (?:more|less)\b|Add {n}\b|\d {word}s?\b', text)) for n, word in ((10, 'ten'), (100, 'hundred')))
        if (tens, hundreds)[q['skill'] == '2.NBT.B.8-1'] > (tens, hundreds)[q['skill'] == '2.NBT.B.8-2']:
            off.append((q['id'], text))
    assert off == []


def test_the_puzzles_two_checkers_called_wrong_stay_fixed():
    """The 50 in issue #118: judged without knowing which ones had been flagged, and both said the skill was wrong."""
    fixed = {
    'K.OA.A.4-1': 'K.NBT.A.1_set1_q01 unitK-5_test1_q01 unitK-5_test2_q01',
    'K.OA.A.5-2': 'K.OA.A.5_set2_q05 K.OA.A.5_set4_q05',
    '1.OA.A.1-3': '1.MD.A.1_set3_q04',
    '1.NBT.C.5-1': '1.NBT.C.5_set3_q10',
    '1.OA.C.5-2': '1.OA.C.5_set1_q05 1.OA.C.5_set3_q03',
    '2.G.A.3-2': '2.G.A.3_set2_q07',
    '2.MD.D.9-2': '2.MD.D.9_set1_q03 2.MD.D.9_set3_q03 2.MD.D.9_set4_q03 unit2-8_test2_q07',
    '2.NBT.B.5-2': '2.NBT.B.5_set2_q02',
    '2.NBT.B.8-1': '2.NBT.B.8_set4_q10',
    '2.MD.D.10-2': 'unit2-8_test1_q02',
    '3.G.A.1-1': '3.G.A.1_set1_q06',
    '3.MD.C.5-1': '3.MD.C.5_set3_q10',
    '3.NBT.A.2-2': '3.NBT.A.2_spot1',
    '3.OA.A.3-1': '3.OA.A.3_set1_q07',
    '4.MD.A.2-1': '4.MD.A.2_set2_q08 4.MD.A.2_set2_q10 4.MD.A.2_set3_q08',
    '4.MD.C.5-2': '4.MD.C.6_set3_q04',
        '4.MD.C.6-1': '4.MD.C.6_spot2',   # given a question that does use a protractor
    '4.NBT.B.4-1': '4.NBT.B.4_set2_q10',
    '4.NF.C.7-1': '4.NF.C.7_set1_q09 4.NF.C.7_set4_q07',
    '5.NF.B.3-2': '5.MD.B.2_set3_q08',
    '5.NF.A.1-2': '5.NF.A.2_set1_q04 5.NF.A.2_set4_q01 unit5-4_test2_q08',
    '6.EE.C.9-3': '6.EE.C.9_set4_q02',
    '6.NS.A.1-2': '6.NS.A.1_set3_q04',
    '6.NS.B.3-2': '6.NS.B.3_set4_q08',
    '6.SP.B.5-3': '6.SP.A.2_set3_q02 6.SP.B.4_set4_q08',
    '7.EE.B.4-1': '7.EE.B.4_set3_q04',
    '7.G.B.5-2': '7.G.A.2_set1_q06 7.G.A.2_set3_q05 7.G.A.2_set3_q07 7.G.A.2_set4_q07 unit7-6_test1_q04',
    '7.G.B.4-2': '7.G.B.4_set4_q08',
    '7.G.B.6-2': '7.G.B.6_set2_q02 unit7-6_test2_q08',
    '7.NS.A.1-5': '7.NS.A.1_set4_q05',
    '7.NS.A.3-1': '7.NS.A.3_set4_q08',
    '7.SP.C.8-3': '7.SP.C.8_set1_q03',
    }
    tied = {puzzle: skill for skill, puzzles in fixed.items() for puzzle in puzzles.split()}
    assert len(tied) == 50 and {puzzle: bank.question(puzzle)['skill'] for puzzle in tied} == tied


def test_every_skill_is_still_asked_about():
    asked = Counter(q['skill'] for q in BANK)
    assert min(asked[skill] for skill in bank.skills()) >= 3


def test_find_my_spot_asks_about_the_topics_own_skills():
    """One answer stands for the whole topic there, so it has to be about that topic."""
    assert [q['id'] for q in BANK if q['use'] == 'spot' and bank.skills()[q['skill']]['topic'] != q['topic']] == []


def test_not_sure_in_grade_7_asks_about_negative_numbers_and_equations():
    """They are two of the biggest topics of the year, so ten right answers can't leave them out."""
    order = list(bank.topics())
    for grade, row in bank.spot_rows()['notSure'].items():
        assert len(row) == len(set(row)) == 10 and row == sorted(row, key=order.index), grade
    row = bank.spot_rows()['notSure']['7']
    assert any(topic.startswith('7.NS.A.') for topic in row) and '7.EE.B.4' in row


def test_a_miss_never_points_at_another_grade():
    """A skill of a neighboring topic is fine, but "Try ... again" must not send a child to another grade."""
    topics, skills = bank.topics(), bank.skills()
    assert [q['id'] for q in BANK if topics[q['topic']]['grade'] != topics[skills[q['skill']]['topic']]['grade']] == []
