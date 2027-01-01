"""A lesson a child can follow: fractions as they are written on paper, the class's own way, words for the child's own grade, one direction
at a time, and another way to see a step for a child who asks (issue #182)."""
import asyncio
import copy
import json

import pytest

from backend.lessons import another, build, findings, level, method, newpiece, smoke, voice, writer
from backend.lessons.engine import checks, intake, say
from backend.lessons.engine.kit import catalog
from backend.lessons.frame import build_document, kit_bundle
from backend.lessons.writer import ColdLook, KeyItem, LessonKey, LessonReview, ReviewNote
from backend.tests.account_helpers import create_child, mutate, picker, select_child, unlock
from backend.tests.test_lessons import (PASSING, SHIPPED, SKILL, FakeAdapter, FakeRobot, ToneVoice, ask, checked, family, key, lessons_on, make, must,  # noqa: F401
                                        in_browser, no_stand_ins_left_behind, node_robot_or_skip, page, run, script, stand_ins, suggestion, upload)

HOMEWORK = SHIPPED['order-fractions']
PROBLEM, FRACTIONS = '3/7 × 1/5 + 2/7 × 1/5', '7.NS.A.3-1'


# ------------------------------------------------------------------ fractions, said and read

@pytest.mark.parametrize('written,spoken', [
    ('3/7 times 1/5 is 3/35', 'three sevenths times one fifth is three thirty-fifths'),
    ('3/7 × 1/5 + 2/7 × 1/5 = 1/7', 'three sevenths times one fifth plus two sevenths times one fifth is one seventh'),
    ('You have 2 1/2 cups.', 'You have two and one half cups.'), ('Is it 1/144 of it?', 'Is it one over one hundred forty-four of it?'),
    ('It costs $3.50, or 25%.', 'It costs $3.50, or 25%.'),
    # An answer button can be just a sign, and a sign can be talked about. Neither may come out as silence.
    ('×', 'times'), ('+', 'plus'), ('Is there a × waiting?', 'Is there a times sign waiting?'), ('Tap the first × sign.', 'Tap the first times sign.'), ('It goes before +.', 'It goes before plus.')])
def test_the_voice_says_a_fraction_the_way_people_do(written, spoken):
    assert say.aloud(written) == spoken


def test_what_was_heard_is_read_back_as_the_same_fraction():
    assert say.with_fractions('three sevenths times one fifth is three thirty-fifths') == '3/7 times 1/5 is 3/35'
    assert voice.heard_right(say.aloud('×'), 'Times.') == 1 and voice.heard_right(say.aloud('3 × 4 = 12'), 'Three times four equals twelve.') == 1
    assert voice.heard_right(say.aloud('3/7 × 1/5 = 3/35'), '3/7 × 1/5 = 3/35') == 1 and voice.heard_right(say.aloud('3/7 × 1/5 = 3/35'), 'three sevenths times one fifth is three thirty-sixths') == 0
    assert say.with_fractions('twenty-one hundredths') == '21/100' and say.with_fractions('Look at the third step.') == 'look at the third step.'


def test_no_fraction_is_left_with_a_slash_on_the_homework_lesson_on_a_computer_or_a_phone():
    """The robot fails a page that shows "3/7" with a slash, something too small to tap, or something that looks picked before a tap."""
    lesson = checked(copy.deepcopy(HOMEWORK))
    report = node_robot_or_skip(*build_document(lesson, kit_bundle(lesson), next_label='Keep going', another=True), modes=('right', 'slip', 'phone'))
    assert report['passed'], [check for check in report['checks'] if not check['ok']]


# ------------------------------------------------------------------ the homework, kept as a test for good

def test_the_homework_goes_multiply_multiply_add_simplify():
    assert HOMEWORK['source']['problem'].startswith(PROBLEM)
    lesson = checked(copy.deepcopy(HOMEWORK))
    assert lesson['steps'] == ['Multiply first', 'Then add', 'Make it simpler']
    turns = [item for part in lesson['parts'] for kind, item, _ in checks._events(lesson, part) if kind == 'turn']
    # The kid multiplies the second pair, adds (5/35, not the 5/70 that was written) and simplifies.
    assert [(turn['ask'], turn['right']) for turn in turns if turn['type'] == 'number' and not turn.get('alone')] == [('2/7 × 1/5 = ?', '2/35'), ('5/35 = ?', '1/7')]
    adding = next(turn for turn in turns if turn['type'] == 'choose')
    assert adding['ask'] == '3/35 + 2/35 = ?' and {option['t'] for option in adding['options']} == {'5/70', '5/35', '6/35'}
    assert checks.clear_errors(lesson) == [] and checks.level_errors(lesson, level.level('7')) == [] and checks.way_errors(lesson, None) == []


def homework_brief(name):
    """What the writer is told about one of the made-up homework pages."""
    class Adapter(FakeAdapter):
        async def key(self, problems):
            self.calls.append('key')
            wants = {'homework-example': dict(way='pull-out-same', way_from='example')}.get(name, {})
            return LessonKey(items=[KeyItem(id=problem['id'], answer='1/7', check=f'{PROBLEM} = 1/7', slip='', **wants) for problem in problems])
    adapter = Adapter([copy.deepcopy(HOMEWORK)] * 9)
    run(build.build_lesson(copy.deepcopy(smoke.PAGES[name]), adapter, voice.SilentVoice(), robot=FakeRobot(), lesson_id='x'))
    return adapter.sent[0]['brief']


def test_the_same_homework_gets_the_way_its_own_page_shows():
    usual, named, example = homework_brief('homework'), homework_brief('homework-named'), homework_brief('homework-example')
    # No clue on the page: the usual way, and nothing may say it is the teacher's.
    assert usual['way']['id'] == 'order-of-operations' and usual['way']['from'] == 'usual' and usual['way']['class_way'] is False
    # Named in the directions, or worked out in an example: that way, with the page's own words along.
    assert named['way']['id'] == 'pull-out-same' and named['way']['from'] == 'directions' and named['way']['page_calls_it'] == 'distributive property' and named['way']['class_way']
    assert example['way']['id'] == 'pull-out-same' and example['way']['from'] == 'example' and '1/3 × (1/4 + 2/4)' in example['way']['on_the_page']
    assert usual['way']['trick'].startswith('Brackets, then powers') and 'trick' not in named['way']   # a short trick about × before + is easily untrue
    # The written steps lead, and the tool for them is offered first.
    assert usual['way']['leads'] == 'written work' and list(usual['pieces']['suggested'])[0] == 'simplify'


def test_two_grades_get_the_same_math_in_different_words():
    seven, four = homework_brief('homework'), homework_brief('homework-grade-4')
    assert seven['kid'] == {'grade': '7'} and four['kid'] == {'grade': '4'} and seven['way'] == four['way']
    assert four['level']['words'] < seven['level']['words'] and four['level']['how'] != seven['level']['how'] and 'above their grade' in four['level']['problem_is'] and 'problem_is' not in seven['level']
    long = 'Multiply the tops of the two fractions and then multiply the bottoms of them'
    lesson = checked()
    next(iter(lesson['clips'].values()))['s'][0]['t'] = long
    assert checks.level_errors(lesson, level.level('7')) == [] and 'grade 1 needs' in checks.level_errors(lesson, level.level('1'))[0]


def test_a_way_is_taken_from_the_page_only_when_it_is_really_there():
    item = {'problem': PROBLEM, 'subskill_id': FRACTIONS, 'context': ['Find the value.'], 'example': '', 'kid_work': '3/35 + 2/35'}
    assert method.settle(item)['from'] == 'usual'
    # The reader says an example shows it, and there is no example: not taken.
    assert method.settle({**item, 'way': 'pull-out-same', 'way_from': 'example'})['from'] == 'usual'
    # The child's own steps are followed, and never called the class's way.
    steps = method.settle({**item, 'way': 'order-of-operations', 'way_from': 'child_steps'})
    assert steps['from'] == 'child_steps' and steps['class_way'] is False
    # A method that is named wins over everything. "The number line below" is a picture, not a method.
    assert method.settle({**item, 'context': ['Use the distributive property.'], 'way': 'order-of-operations', 'way_from': 'child_steps'})['id'] == 'pull-out-same'
    assert method.named(['The number line below shows 3.'], '3.NF.A.2-1') is None
    # A method the book does not know is passed on in the page's own words.
    unknown = method.settle({**item, 'context': ['Use the lattice method.']})
    assert unknown['id'] == '' and unknown['name'] == 'lattice method' and unknown['class_way']


def test_every_skill_in_the_book_has_a_way_with_pieces_that_exist():
    cards, by_skill = method._book()
    rows = intake.skill_rows()
    assert len(by_skill) >= 600 and not [skill for skill in by_skill if skill not in rows]
    for skill in by_skill:
        assert method.ways_for(skill), skill
    missing = {piece for card in cards.values() for piece in card['pieces'] if piece not in catalog.PIECES}
    assert not missing


# ------------------------------------------------------------------ what the checker stops

def told(ask, said, kind='tap'):
    lesson = checked()
    for part in lesson['parts']:
        for at, step in enumerate(part['steps']):
            if 'turn' in step and at and 'say' in part['steps'][at - 1]:
                step['turn']['ask'] = ask
                lesson['clips'][part['steps'][at - 1]['say']]['s'][-1]['t'] = said
                return checks.clear_errors(lesson)
    raise AssertionError('no turn with a line before it')


def test_one_direction_at_a_time():
    # What was on the screen in front of the child in issue #182.
    assert 'both are on the screen together' in told('Tap the five overlap cells.', 'Select overlaps, then group.')[0]
    assert 'two directions' in told('Tap the sign, then type the answer.', 'Here is the next line.')[0]
    # The same thing said twice, a question, or no direction at all is one direction.
    assert told('Tap the sign to do next.', 'Which sign comes next?') == [] and told('Fill every row.', 'Tap the empty squares to fill every row.') == []
    assert told('Tap the sign.', 'Now tap the sign to do next.') == []


def test_only_a_page_that_shows_it_may_be_called_the_class_way():
    lesson = checked()
    next(iter(lesson['clips'].values()))['s'][0]['t'] = 'This is how your teacher does it.'
    assert 'nothing on the page shows that' in checks.way_errors(lesson, method.settle({'problem': PROBLEM, 'subskill_id': FRACTIONS}))[0]
    assert checks.way_errors(lesson, {'class_way': True}) == []


@pytest.mark.parametrize('new,theirs,stopped', [
    ('4/9 × 4/8 + 8/9 × 4/8 = ?', PROBLEM, 'simplest form'), ('4/9 × 6/11 + 8/9 × 6/11 = ?', PROBLEM, 'harder than theirs'),
    ('4/9 × 1/2 + 2/9 × 1/2 = ?', PROBLEM, None), ('1/4 + 1/6 = ?', '1/2 + 1/3', None), ('Simplify 8/12.', 'Simplify 6/9.', None), ('63 - 27 = ?', '52 - 17', None)])
def test_the_last_problem_is_no_harder_than_their_own(new, theirs, stopped):
    found = checks._harder_fractions(new, theirs)
    assert any(stopped in item for item in found) if stopped else found == []


# ------------------------------------------------------------------ pieces built on the server

@pytest.fixture
def built_piece(monkeypatch):
    """The grid on the board of the made-up lesson was built on the server and has not been found clear yet."""
    monkeypatch.setitem(catalog.PIECES, 'grid', {**catalog.PIECES['grid'], 'built_on_server': True, 'passed': False})
    monkeypatch.setattr(catalog, 'refresh', lambda: None)
    out = {'passed': [], 'retired': []}
    monkeypatch.setattr(newpiece, 'passed', lambda names, **_: out['passed'].extend(names))
    monkeypatch.setattr(newpiece, 'retire', lambda name, why, **_: out['retired'].append((name, why)) or True)
    return out


class Looker(FakeAdapter):
    """A model that also looks at one screen with nothing else told."""
    def __init__(self, *args, clear=(True,) * 60, **kwargs):
        super().__init__(*args, **kwargs)
        self.clear, self.seen = list(clear), []

    async def look(self, picture):
        self.calls.append('look'); self.seen.append(picture)
        return ColdLook(what_to_do='Tap a square', how_it_helps='It counts rows', clear=self.clear.pop(0), why_not='two things glow')


class Shooting(FakeRobot):
    """A robot that leaves pictures of the kid turns, as the real one does."""
    def __call__(self, lesson, bundle, shots_dir=None):
        from pathlib import Path
        if shots_dir:
            for name in ('turn1', 'turn2', 'turn3'):
                (Path(shots_dir) / f'{name}.png').write_bytes(name.encode())
        return super().__call__(lesson, bundle, shots_dir)


def test_an_unclear_new_piece_is_stopped_and_taken_out_of_the_kit(built_piece):
    adapter = Looker([script() for _ in range(12)], clear=(False,) * 40)
    result, _ = make(adapter=adapter, robot=Shooting())
    assert not result.ok and 'look' in adapter.calls and any('could not tell what to do' in line for told in adapter.told for line in told)
    assert [name for name, _ in built_piece['retired']] == ['grid'] and built_piece['passed'] == []
    # The one who looks sees the picture and nothing else.
    assert adapter.seen[0] == b'turn1'


def test_a_clear_new_piece_passes_once_and_an_old_one_is_not_looked_at(built_piece, monkeypatch):
    adapter = Looker()
    result, _ = make(adapter=adapter, robot=Shooting())
    assert result.ok and adapter.calls.count('look') == 2 and built_piece == {'passed': ['write', 'grid'], 'retired': []}   # every kid turn but the last, which has no picture
    monkeypatch.setitem(catalog.PIECES, 'grid', {**catalog.PIECES['grid'], 'passed': True})
    adapter = Looker()
    result, _ = make(adapter=adapter, robot=Shooting())
    assert result.ok and 'look' not in adapter.calls


@pytest.mark.parametrize('question', [8, 13, 14])
def test_unclear_wrong_words_or_off_the_homework_blocks_a_new_piece_only(built_piece, monkeypatch, question):
    note = lambda: LessonReview(notes=[ReviewNote(question=question, fix='part 5: nobody could tell')])
    assert note().must_fix(new_piece=True) == ['part 5: nobody could tell'] and note().must_fix() == [] and note().polish() == ['part 5: nobody could tell']
    result, _ = make(adapter=Looker([script() for _ in range(12)], [note() for _ in range(12)]), robot=Shooting())
    assert not result.ok and [name for name, _ in built_piece['retired']] == ['grid']
    monkeypatch.setitem(catalog.PIECES, 'grid', {**catalog.PIECES['grid'], 'passed': True})
    result, _ = make(adapter=Looker([script() for _ in range(12)], [note() for _ in range(12)]), robot=Shooting())
    assert result.ok


def test_taking_a_piece_out_keeps_its_file_and_leaves_shipped_pieces_alone(tmp_path, monkeypatch):
    monkeypatch.setattr(newpiece.catalog, 'refresh', lambda: None)
    (tmp_path / 'pieces').mkdir(); (tmp_path / 'cases').mkdir()
    (tmp_path / 'pieces' / 'twogrid.js').write_text('code'); (tmp_path / 'cases' / 'twogrid.json').write_text('[]')
    (tmp_path / 'specs.json').write_text(json.dumps({'specs': {'twogrid': {}, 'other': {}}, 'code': {'twogrid': 'x'}}))
    assert newpiece.retire('twogrid', 'a child could not tell what to tap', folder=tmp_path, by='a person')
    assert not (tmp_path / 'pieces' / 'twogrid.js').exists() and (tmp_path / 'retired' / 'twogrid.js').read_text() == 'code' and (tmp_path / 'retired' / 'twogrid.json').exists()
    kept = json.loads((tmp_path / 'specs.json').read_text())
    assert list(kept['specs']) == ['other'] and kept['code'] == {}
    log = json.loads((tmp_path / 'CHANGELOG.json').read_text())[-1]
    assert (log['piece'], log['kind'], log['why'], log['by']) == ('twogrid', 'retired', 'a child could not tell what to tap', 'a person')
    assert newpiece.retire('twogrid', 'again', folder=tmp_path) is False and newpiece.retire('simplify', 'shipped', folder=tmp_path) is False and newpiece.retire('../x', 'no', folder=tmp_path) is False


# ------------------------------------------------------------------ a solved example on the page

def test_a_solved_example_on_the_page_reaches_the_lesson(family, security_context):
    child, _ = family
    upload_id = upload(security_context, child, [(PROBLEM, '5/70', 'incorrect', FRACTIONS, {'directions': 'Find the value.'})])
    with security_context.db.transaction() as conn:
        field = lambda text, uncertain=False: {'text': text, 'uncertain': uncertain}
        shown = [{'id': 'ex', 'type': 'example', 'title': field('Example'), 'content': field('1/3 × 1/4 + 1/3 × 2/4 = 1/3 × (1/4 + 2/4)')},
                 {'id': 'blur', 'type': 'example', 'title': field('Example'), 'content': field('something blurry', True)}]
        conn.execute('INSERT INTO homework_pages(upload_id,page_number,extraction_json) VALUES (?,1,?)', (upload_id, json.dumps({'worksheet': {'shared_context': shown}, 'problems': []})))
        found = findings.page_findings(conn, child['id'], upload_id)
    assert '1/3 × (1/4 + 2/4)' in found['items'][0]['example'] and '1/3 × (1/4 + 2/4)' not in ' '.join(found['items'][0]['context'])
    asked = findings.key_request(found)[0]
    assert '1/3 × (1/4 + 2/4)' in json.dumps(asked, ensure_ascii=False) and 'pull-out-same' in json.dumps(asked) and 'blurry' not in json.dumps(asked)


# ------------------------------------------------------------------ "Show me another way"

def small(a='1/2', b='1/3', product='1/6', last='Now try yours the same way.', **changes):
    """What a writer sends for one step seen another way: a picture of one fraction of another, with easy numbers."""
    return {'facts': [f'{a} × {b} = {product}'], 'parts': [{'steps': [
        {'do': [{'op': 'put', 'id': 'p', 'piece': 'fracarea', 'at': 'full', 'a': a, 'b': b}]},
        {'say': ['Here is one whole square.', {'t': f'Take {a} of it this way.', 'do': [{'op': 'show', 'id': 'p', 'what': 'a', 'when': .5}]},
                 {'t': f'Now take {b} of it the other way.', 'do': [{'op': 'show', 'id': 'p', 'what': 'both', 'when': .5}]},
                 {'t': f'So {a} times {b} is {product}.', 'do': [{'op': 'label', 'id': 'p', 'when': .4}]}, last]}]}], **changes}


class Ways(FakeAdapter):
    def __init__(self, answers=None, verdicts=None):
        super().__init__([copy.deepcopy(HOMEWORK)], answer='1/7', check=f'{PROBLEM} = 1/7')
        self.answers, self.verdicts, self.tasks = list(answers or [small()]), list(verdicts or []), []

    async def another(self, task, kit_md, previous=None, problems=()):
        self.calls.append('another'); self.tasks.append(task); self.told.append(list(problems))
        answer = self.answers.pop(0) if len(self.answers) > 1 else self.answers[0]
        if isinstance(answer, Exception):
            raise answer
        return copy.deepcopy(answer)

    async def review_another(self, task, script, images=None):
        self.calls.append('review_another')
        return self.verdicts.pop(0) if self.verdicts else LessonReview(notes=[])


@pytest.fixture
def watching(family, security_context, lessons_on, monkeypatch):
    """A child with the homework lesson open: (child, client, the adapter, the lesson's page, a function that asks for another way)."""
    child, client = family
    from backend import main
    upload_id = upload(security_context, child, [(PROBLEM + ' =', '5/70', 'incorrect', FRACTIONS, {'directions': 'Find the value.'})])
    adapter = stand_ins(Ways())
    main.app.state._state['another_robot'] = FakeRobot()
    ask(client, upload_id)
    lesson = suggestion(client, upload_id)['lesson']
    view = client.get(f"/api/lessons/kid/{lesson['id']}").json()
    with security_context.db.transaction() as conn:
        stored = json.loads(conn.execute('SELECT lesson_json FROM lessons').fetchone()[0])
    part, turn = next((at, step['turn']) for at, one in enumerate(stored['parts']) for step in one['steps'] if step.get('turn', {}).get('right') == '2/35')

    def press(**changes):
        body = {'token': view['messageToken'], 'part': part, 'ask': turn['ask'], 'piece': 'simplify', 'seen': 0, **changes}
        return mutate(client, 'POST', f"/api/lessons/kid/{lesson['id']}/another", json=body)
    yield child, client, adapter, lesson, press
    main.app.state._state.pop('another_robot', None)


def state(client, lesson, made):
    return client.get(f"/api/lessons/kid/{lesson['id']}/another/{made['id']}")


def test_a_stuck_child_sees_another_way_and_comes_back(watching, security_context):
    child, client, adapter, lesson, press = watching
    assert 'another' not in adapter.calls   # nothing is written ahead
    made = press().json()
    assert made['state'] == 'making'
    ready = state(client, lesson, made).json()
    assert ready['state'] == 'ready' and len(ready['messageToken']) >= 24
    # What the writer was told: the step, the picture that did not help, the child's grade in words, and never to give the answer away.
    task = adapter.tasks[0]
    assert task['wanted'] == 'picture' and task['did_not_help'] == 'simplify' and task['answer_to_this_step_never_to_be_given_away'] == '2/35'
    assert task['level']['kid_grade'] == '3' and child['firstName'] not in json.dumps(task) and '2/35' not in json.dumps(task['already_said'])
    html = client.get(f"/api/lessons/kid/{lesson['id']}/another/{made['id']}/frame")
    assert html.status_code == 200 and 'sandbox allow-scripts' in html.headers['content-security-policy'] and 'Back to my step' in html.text and ready['messageToken'] in html.text
    # Asking for the same one again is free. Watched already: the next kind is made.
    assert press().json()['id'] == made['id'] and adapter.calls.count('another') == 1
    second = press(seen=1).json()
    assert second['id'] != made['id'] and adapter.tasks[-1]['wanted'] == 'smaller'
    third = press(seen=2).json()
    assert adapter.tasks[-1]['wanted'] == 'method' and adapter.tasks[-1]['way']['id'] == 'pull-out-same' and third['id'] not in (made['id'], second['id'])
    with security_context.db.transaction() as conn:
        taps = conn.execute('SELECT * FROM lesson_another_taps').fetchall()
        # Every tap is kept with the skill and the picture on the board, and it is never a miss.
        assert len(taps) == 4 and {(tap['subskill_id'], tap['piece'], tap['way']) for tap in taps} == {(FRACTIONS, 'simplify', 'order-of-operations')}
        assert another.tally(conn)[0] == {'piece': 'simplify', 'skill': FRACTIONS, 'taps': 4, 'lessons': 1}
        assert conn.execute('SELECT COUNT(*) FROM learning_evidence').fetchone()[0] == 0 and conn.execute('SELECT COUNT(*) FROM lesson_views').fetchone()[0] == 0


@pytest.mark.parametrize('sent,why', [
    (small(a='2/7', b='1/5', product='2/35'), 'gives away 2/35'),
    ({**small(), 'parts': small()['parts'] * 2}, 'exactly one part'),
    (json.loads(json.dumps(small()).replace('"fracarea"', '"simplify"').replace('"a": "1/2", "b": "1/3"', '"expr": "1/2 × 1/3"')), 'did not help')])
def test_another_way_goes_through_the_same_checks_as_a_lesson(watching, sent, why):
    _, client, adapter, lesson, press = watching
    adapter.answers = [sent, small()]
    made = press().json()
    assert state(client, lesson, made).json()['state'] == 'ready' and adapter.calls.count('another') == 2
    assert any(why in problem for problem in adapter.told[-1]), adapter.told[-1]


def test_a_second_reader_can_send_it_back_and_a_child_is_told_plainly_when_there_is_none(watching, security_context):
    _, client, adapter, lesson, press = watching
    adapter.verdicts = [must('one part is not always 1 out of 6')]
    assert state(client, lesson, press().json()).json()['state'] == 'ready' and 'one part is not always' in adapter.told[-1][0]
    # Nothing useful comes back for any kind that is left: the child is told, and comes back to the step.
    adapter.answers = [{'nothing': 'useful'}]
    gone = press(seen=1).json()
    assert state(client, lesson, gone).json()['state'] == 'none'
    assert [row['status'] for row in rows(security_context)] == ['ready', 'failed', 'failed'] and [row['kind'] for row in rows(security_context)] == ['picture', 'smaller', 'method']
    # Both are passed over from now on. The one that worked is still there.
    first = press(seen=1).json()
    assert first['id'] != gone['id'] and first['state'] == 'ready'


def rows(security):
    with security.db.transaction() as conn:
        return conn.execute("SELECT * FROM lesson_another ORDER BY CASE kind WHEN 'picture' THEN 0 WHEN 'smaller' THEN 1 ELSE 2 END").fetchall()


def test_when_one_kind_cannot_be_made_a_waiting_child_gets_the_next_one(watching, security_context):
    _, client, adapter, lesson, press = watching
    bad = {'nothing': 'useful'}
    adapter.answers = [bad, bad, bad, small()]
    made = press().json()
    assert state(client, lesson, made).json()['state'] == 'ready' and [task['wanted'] for task in adapter.tasks] == ['picture'] * 3 + ['smaller']
    assert [(row['kind'], row['status']) for row in rows(security_context)] == [('picture', 'failed'), ('smaller', 'ready')]
    # Watched: the next press gives another one, not this one again.
    assert press().json()['id'] == made['id']
    second = press(seen=1).json()
    assert second['id'] != made['id'] and adapter.tasks[-1]['wanted'] == 'method' and state(client, lesson, second).json()['state'] == 'ready'


def test_another_way_belongs_to_one_child_and_has_a_daily_limit(watching, security_context, monkeypatch):
    child, client, adapter, lesson, press = watching
    made = press().json()
    assert press(token='x' * 32).status_code == 400 and press(ask='Something else?').json()['state'] == 'none'
    monkeypatch.setattr(another, 'PER_DAY', 1)
    assert press(seen=1).json()['id'] == made['id']   # used up for today: one that is made already is still shown
    picker(client); unlock(client)
    sibling = create_child(client, 'Sib', grade='3').json()
    picker(client); select_child(client, sibling['id'])
    assert press().status_code == 404 and state(client, lesson, made).status_code == 404
    with security_context.db.transaction() as conn:
        conn.execute('DELETE FROM lessons')
        assert [conn.execute(f'SELECT COUNT(*) FROM {table}').fetchone()[0] for table in ('lesson_another', 'lesson_another_audio', 'lesson_another_taps')] == [0, 0, 0]


def test_a_service_that_was_away_is_asked_once_more(watching, security_context):
    from backend.provider import ExtractionError
    _, client, adapter, lesson, press = watching
    adapter.answers = [ExtractionError('provider_unavailable', 'no', 503), small()]
    made = press().json()
    assert state(client, lesson, made).json()['state'] == 'none'
    again = press().json()
    assert again['id'] == made['id'] and state(client, lesson, again).json()['state'] == 'ready'


def test_the_button_is_only_there_when_another_way_can_be_made(watching, monkeypatch):
    _, client, _, lesson, _ = watching
    frame = lambda: client.get(f"/api/lessons/kid/{lesson['id']}/frame").text
    assert '"another":true' in frame().replace(' ', '')
    monkeypatch.delenv('VISION_API_KEY')
    assert '"another":true' not in frame().replace(' ', '')


def test_the_robot_plays_another_way_on_a_computer_and_a_phone():
    lesson = checks.normalise(copy.deepcopy(HOMEWORK))
    part, step = next((p, s) for p, one in enumerate(lesson['parts']) for s, item in enumerate(one['steps']) if item.get('turn', {}).get('right') == '2/35')
    row = {'id': 'x', 'part': part, 'step': step, 'kind': 'picture'}
    made, problems = another.check(another.prepare(small(), row), lesson['parts'][part]['steps'][step]['turn'], ['simplify'], {'level': level.level('5')})
    assert problems == []
    checks.silent_timing(made)
    report = node_robot_or_skip(*build_document(made, kit_bundle(made), next_label='Back to my step'), modes=('right', 'phone'))
    assert report['passed'], [check for check in report['checks'] if not check['ok']]


def test_a_step_that_is_a_choice_has_its_why_shown():
    """Which sign comes next is not a number to work out: a picture of one multiplication says nothing about it."""
    lesson = {**checks.normalise(copy.deepcopy(HOMEWORK)), 'way': {'id': 'order-of-operations'}}
    places = {item['turn'].get('value') or item['turn'].get('right'): (p, s) for p, one in enumerate(lesson['parts']) for s, item in enumerate(one['steps']) if 'turn' in item}
    told = {}
    for name in ('next', '2/35'):
        part, step = places[name]
        row = {'id': 'x', 'part': part, 'step': step, 'kind': 'picture'}
        told[name] = (another.task_for(lesson, {'subskill_id': FRACTIONS}, row, '7')['do_this'], another.pieces_for(lesson, {'subskill_id': FRACTIONS}, row)[0], another.kinds_for(lesson, part, step, FRACTIONS))
    assert told['next'] == (another.CHOICE['picture'], told['next'][1], ['picture', 'smaller']) and told['next'][1][0] == 'groups' and 'write' in told['next'][1]
    assert told['2/35'] == (another.ASK['picture'], told['2/35'][1], ['picture', 'smaller', 'method']) and told['2/35'][1][0] == 'fracarea'


def test_a_number_beside_brackets_is_multiplied():
    assert checks.check_fact('2(3 + 4) = 14') is True and checks.check_fact('2(3) = 6') is True and checks.check_fact('(1 + 2)(3) = 10') is False
    assert checks.check_fact('1/5 × (3/7 + 2/7) = 1/7') is True


@pytest.mark.parametrize('fact,holds', [('10% + 10% + 5% = 25%', True), ('25% of 80 = 20', True), ('25% of 80 = 30', False), ('1/4 of 80 = 20', True), ('2/3 of (9 + 3) = 8', True), ('0.5 = 50%', True), ('20% of 45 ≈ 9', True)])
def test_percents_and_parts_of_a_number_are_worked_out_too(fact, holds):
    assert checks.check_fact(fact) is holds


def test_the_line_on_the_last_card_is_short_and_never_costs_a_lesson():
    brief = {'item': {'problem': '5 × 3', 'kid_answer': '16', 'answer': '15'}, 'slip': {}, 'skill': {}}
    end = lambda text: build.prepare({**script(), 'end': text, 'id': 'x'}, {**brief, 'lesson_id': 'x'}).get('end')
    assert end('You did it all on your own!') == 'You did it all on your own!'
    assert end('You counted every square. Then you wrote a number sentence for it, all by yourself.') == 'You counted every square.'
    assert end('You counted every square and then you wrote a number sentence for it, all by yourself') == ''


def test_on_the_last_try_only_untrue_or_unkind_holds_another_way_back(watching):
    """Whether it could help even more is worth two rewrites. After that a child who is waiting gets it."""
    _, client, adapter, lesson, press = watching
    could_help_more = lambda: must('show the groups too', question=2)
    adapter.verdicts = [could_help_more(), could_help_more(), could_help_more()]
    assert state(client, lesson, press().json()).json()['state'] == 'ready' and adapter.calls.count('another') == 3
    adapter.verdicts = [must('that is not true', question=1) for _ in range(6)]
    assert state(client, lesson, press(seen=1).json()).json()['state'] == 'none'


def test_a_card_measured_the_moment_it_opens_is_fitted_first(tmp_path):
    """The robot can look at a card before the player has fitted it. The help line under "3 × 5 = ?" was still there then, and a good
    lesson was sent back again and again for words the writer had not even written."""
    source = copy.deepcopy(SHIPPED['area-inside'])
    turn = next(step['turn'] for part in source['parts'] for step in part['steps'] if step.get('turn', {}).get('ask') == 'How many squares inside?')
    turn['ask'] = '3 × 5 = ?'
    turn.pop('tiles', None)
    lesson = checked(source)
    (tmp_path / 'page.html').write_text(build_document(lesson, kit_bundle(lesson), next_label='Keep going')[0], encoding='utf-8')
    found = in_browser('lesson_card.mjs', tmp_path / 'page.html', timeout=90)
    assert found['help'] == 'Tap the numbers, then press Check.' and found['fits'] == [] and found['after'] == '3 × 5 = ?'
