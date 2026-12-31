"""The mistake behind a wrong answer, and the game that is about it. See backend/games/mistakes.py."""
import json
from pathlib import Path

import pytest

from backend.games import mistakes, prompts
from backend.tests.test_games_fit_homework import family, mark, page  # noqa: F401  (fixtures and helpers)

ROOT = prompts.ROOT
SKILLS = {row['subskill_id']: row for row in json.loads((ROOT / 'data' / 'sidekick_skill_map_v2.json').read_text(encoding='utf-8'))}
TAGS = [(skill, tag) for skill, items in mistakes.tags().items() for tag in items]
EXAMPLES = [(skill, tag['id'], example) for skill, tag in TAGS for example in tag.get('examples', [])]


@pytest.mark.parametrize('skill,name,example', EXAMPLES, ids=[f'{skill}-{name}-{example["child"][:18]}' for skill, name, example in EXAMPLES])
def test_the_childs_answer_names_its_mistake_and_the_right_answer_names_none(skill, name, example):
    assert mistakes.spot(skill, example['problem'], example['child'], example['answer'], example['check']) == [name]
    if example['answer']:
        assert mistakes.spot(skill, example['problem'], example['answer'], example['answer'], example['check']) == []
        assert mistakes.spot(skill, example['problem'], example['answer'], '', example['check']) == []   # also before there is an answer key


def test_every_tag_is_complete():
    slugs = {item['slug']: item for item in prompts.load_worlds()}
    for skill, tag in TAGS:
        assert skill in SKILLS and tag['about'] and tag['belief'] and tag['from'], (skill, tag['id'])
        assert (tag['seenIn'] == 'drawing') == (tag['id'] not in mistakes.RULES) == (not tag.get('examples')), (skill, tag['id'])
        assert ('game' in tag) != ('newWorld' in tag), (skill, tag['id'])
        if 'game' in tag:
            assert slugs[tag['game']]['subskillId'] == skill
        assert not any(word in (tag['about'] + ' ').casefold() for word in ('wrong', 'fail', '—')), tag['about']
    for skill, items in mistakes.tags().items():
        assert len({tag['id'] for tag in items}) == len(items)
    assert set(mistakes.RULES) == {tag['id'] for _, tag in TAGS if tag['seenIn'] == 'answer'}


def test_a_game_that_names_a_mistake_names_one_its_skill_has():
    for item in prompts.load_worlds():
        if item.get('mistake'):
            assert item['mistake'] in {tag['id'] for tag in mistakes.tags().get(item['subskillId'], [])}, item['slug']


def test_no_right_answer_in_the_skill_map_or_the_question_bank_is_called_a_mistake():
    import re
    plain = lambda text: re.sub(r'\{(\d+)\|(\d+)\}', r'\1/\2', str(text or ''))
    pairs = [(skill, SKILLS[skill][slot + '_q'], SKILLS[skill][slot + '_a']) for skill in mistakes.tags() for slot in ('p1', 'p2')]
    for file in (ROOT / 'backend' / 'practice' / 'data' / 'questions').glob('*.json'):
        bank = json.loads(file.read_text(encoding='utf-8'))
        pairs += [(q['skill'], plain(q['prompt']), plain(q.get('answerShown'))) for q in bank.get('practice', []) + bank.get('spot', []) if q.get('skill') in mistakes.tags()]
    assert len(pairs) > 800
    assert [pair for pair in pairs if mistakes.spot(*pair)] == []


def test_an_answer_that_fits_no_mistake_or_two_claims_nothing():
    assert mistakes.spot('5.NF.B.3-2', '5 pizzas are shared equally by 4 friends. How much does each get?', '17', '5/4', '5 ÷ 4 = 5/4') == []
    assert mistakes.spot('5.NF.B.3-2', '5 pizzas are shared equally by 4 friends. How much does each get?', '', '5/4', '5 ÷ 4 = 5/4') == []
    # Five less four is 1, and so is "one whole pizza each": either could be behind it.
    assert mistakes.spot('5.NF.B.3-2', '5 pizzas are shared equally by 4 friends. How much does each get?', '1', '5/4', '5 ÷ 4 = 5/4') == []
    assert mistakes.spot('K.CC.A.1-1', 'Count on from 7.', '9', '8') == []


def test_the_game_about_the_childs_own_mistake_comes_first(monkeypatch):
    first, second = {'title': 'Pizza Party: Share It All'}, {'title': 'Soup Dragon: Fair Bowls'}
    slugs = [{'slug': 'pizza-party-share-it-all', 'title': first['title'], 'subskillId': '5.NF.B.3-2', 'shell': 'pizza'},
             {'slug': 'soup-dragon-fair-bowls', 'title': second['title'], 'subskillId': '5.NF.B.3-2', 'shell': 'soupdragon', 'mistake': 'shares_with_other_math'}]
    monkeypatch.setattr(prompts, 'load_worlds', lambda: slugs)
    mistakes.games.cache_clear()
    try:
        rows = [first, second]
        assert mistakes.prefer(rows, '5.NF.B.3-2', ['shares_with_other_math']) == [second, first]
        assert mistakes.prefer(rows, '5.NF.B.3-2', ['only_the_remainder']) == [first, second]
        assert mistakes.prefer(rows, '5.NF.B.3-2', []) == rows and mistakes.prefer(rows, '3.OA.A.2-1', ['shares_with_other_math']) == rows
        assert mistakes.world('5.NF.B.3-2', ['shares_with_other_math']) == {'shell': 'soupdragon', 'example': 'soup-dragon-fair-bowls', 'mistake': 'Sharing equally means dividing'}
        assert mistakes.world('5.NF.B.3-2', []) is None
    finally:
        mistakes.games.cache_clear()


def test_the_mistakes_are_read_from_the_childs_own_page(family, security_context):
    child, _ = family
    sharing = [('5.NF.B.3-2', '3 pies are shared equally by 4 friends. How much does each get?', '7'), ('5.NF.B.3-2', '5 yards of ribbon are cut into 8 equal parts. How long is each?', '40'),
               ('5.NF.B.3-2', '9 pounds of rice are split equally into 4 bags. How much in each?', '2 remainder 1')]
    keys = [('3/4', '3 ÷ 4 = 3/4'), ('5/8', '5 ÷ 8 = 5/8'), ('9/4', '9 ÷ 4 = 9/4')]
    upload_id = page(security_context, child, sharing, directions='')
    mark(security_context, child, upload_id, wrong=(0, 1, 2))
    with security_context.db.transaction() as conn:
        for order, (answer, check) in enumerate(keys):
            ref = conn.execute('SELECT id FROM homework_problems WHERE upload_id=? AND problem_order=?', (upload_id, order)).fetchone()['id']
            conn.execute('UPDATE homework_problems SET lesson_key_json=? WHERE id=?', (json.dumps({'item': {'id': ref, 'answer': answer, 'check': check, 'slip': ''}, 'at': 0}), ref))
        assert mistakes.misses(conn, child['id'], '5.NF.B.3-2', upload_id) == ['shares_with_other_math', 'only_the_remainder']
        assert mistakes.misses(conn, child['id'], '5.NF.B.3-2') == ['shares_with_other_math', 'only_the_remainder']
        assert mistakes.misses(conn, child['id'], '5.NF.A.1-2') == []
        assert mistakes.misses(conn, 'somebody-else', '5.NF.B.3-2', upload_id) == []


@pytest.mark.parametrize('kid,answer', [('= .97', '0.97'), ('The answer is 7.', '7'), ('12 cm', '12'), ('12', '12 cm'), ('$3.50', '3.5'), ('8 tens', '80'), ('97 hundredths', '0.97'), ('Yes, because 1/4 is smaller', 'yes'), ('T', 'true'),
                                        ('less than 1', 'less'), ('they are the same', 'equal'), ('3 + 2x', '2x + 3'), ('? + 36 = 60', '36 + ? = 60'), ('1/2 hour', '1/2'), ('-$3', '-3')])
def test_a_right_answer_in_other_words_is_right(kid, answer):
    assert mistakes._right(kid, answer)


@pytest.mark.parametrize('kid,answer', [('12 cm', '12 square cm'), ('4 - 20', '20 - 4'), ('60 + 36 = ?', '36 + ? = 60'), ('4 × 3 = 12', '3 × 4 = 12'), ('7', '70'), ('2 r 1', '2'), ('more', 'less'), ('greater than 1', 'less'), ('0.7', '0.07'), ('9 and 10', '9'), ('-5', '5'), ('no', 'not equal')])
def test_an_answer_that_only_looks_like_the_right_one_is_not_right(kid, answer):
    assert not mistakes._right(kid, answer)


def test_not_equal_is_a_no_and_not_a_yes():
    assert mistakes.spot('3.NF.A.3-1', 'Are 2/4 and 2/8 equal?', 'they are not equal', 'no') == []
    assert mistakes.spot('3.NF.A.3-1', 'Are 2/4 and 2/8 equal?', 'they are equal', 'no') == ['look_alike_is_equal']
    assert mistakes.spot('4.NF.C.7-2', 'Is 0.7 equal to 0.07?', 'never the same', 'no') == []


def test_another_operation_is_only_named_when_the_child_really_used_it():
    # 15 ÷ 4 is 3.75. Rounded it is 4, but 4 is the number in the story.
    assert mistakes.spot('1.OA.A.1-2', 'Omar had some pencils. Omar gave away 4. Now there are 15 left. How many pencils did Omar have at first?', '4', '19', '15 + 4 = 19') == []
    assert mistakes.spot('1.OA.A.1-2', 'Omar had some pencils. Omar gave away 4. Now there are 15 left. How many pencils did Omar have at first?', '11', '19', '15 + 4 = 19') == ['wrong_math_for_the_story']
    # A take-away that lands on a printed number can be a copied number.
    assert mistakes.spot('1.OA.A.1-1', 'Leo has 12 shells. Ava gives Leo 6 more. How many shells does Leo have now?', '6', '18', '12 + 6 = 18') == []
    # Nobody in grade 1 multiplies because of the word "more".
    assert mistakes.spot('1.OA.A.1-1', 'Zoe has 7 marbles. Eli gives Zoe 5 more. How many marbles does Zoe have now?', '35', '12', '7 + 5 = 12') == []
    # The 2/3 in "2/3-cup servings" is not a division.
    assert mistakes.spot('6.NS.A.1-3', 'How many 2/3-cup servings are in 6 cups of yogurt?', '6', '9', '6 ÷ 2/3 = 9') == []
    assert mistakes.spot('6.NS.A.1-3', 'How many 2/3-cup servings are in 6 cups of yogurt?', '4', '9', '6 ÷ 2/3 = 9') == ['multiplies_to_divide']


def test_odd_text_on_a_page_names_nothing_and_stops_nothing(monkeypatch):
    assert mistakes.spot('5.NF.B.3-2', '3 pies are shared by 4 friends. How much each?', '3 4/0', '3/4', '3 ÷ 4 = 3/4') == []
    monkeypatch.setitem(mistakes.RULES, 'leaves_out_the_new_ten', lambda work: work.nothing.here)
    assert mistakes.spot('2.NBT.B.5-1', '47 + 38 = ?', '75', '85', '47 + 38 = 85') == []


def test_one_lucky_hit_on_a_page_full_of_other_misses_names_nothing():
    row = lambda a, b, said: (f'{a} + {b} = ?', said, str(a + b), f'{a} + {b} = {a + b}')
    lucky, others = row(47, 38, '75'), [row(56, 27, '84'), row(68, 15, '29'), row(29, 44, '74')]   # 47 + 38 = 75 loses the new ten, the others are other slips
    assert mistakes.together('2.NBT.B.5-1', [lucky]) == ['leaves_out_the_new_ten']
    assert mistakes.together('2.NBT.B.5-1', [lucky, others[0]]) == ['leaves_out_the_new_ten']      # one for it, one against it
    assert mistakes.together('2.NBT.B.5-1', [lucky, *others]) == []                                # one for it, three against it
    assert mistakes.together('2.NBT.B.5-1', [lucky, row(26, 57, '73'), *others]) == ['leaves_out_the_new_ten'] * 2   # twice is no luck
    unread = [('Tell how you know that 47 + 38 is more than 80.', 'I counted', '', '')] * 3
    assert mistakes.together('2.NBT.B.5-1', [lucky, *unread]) == ['leaves_out_the_new_ten']       # a problem the finder can not read says nothing


def test_the_file_holds_plain_text():
    raw = Path(mistakes.FILE).read_text(encoding='utf-8')
    assert '—' not in raw and json.loads(raw)['skills']
