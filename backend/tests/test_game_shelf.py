"""The shelf: every world, kind of round and piece has tags, and the right ones come back for a skill or for a page of homework."""
import json
import re
import shutil

import pytest

from backend.games import checks, frame, prompts, shelf

SHELLS = frame.KIT_DIR / 'shells'
FILES = {path.stem for path in SHELLS.glob('*.js')} - {'core', 'look', 'pieces'}
SKILLS = {item['subskill_id']: item for item in json.loads((prompts.ROOT / 'data' / 'sidekick_skill_map_v2.json').read_text(encoding='utf-8'))}


def test_every_world_and_game_is_on_the_shelf():
    everything = shelf.shelf()
    assert set(everything['worlds']) == FILES
    assert set(everything['games']) == {path.parent.name for path in shelf.GAMES.glob('*/game.js')}, 'run: python -m backend.games.shelf'


def test_the_shelf_is_up_to_date():
    if not shutil.which('node'):
        pytest.skip('Node is needed to read the games')
    assert json.loads(json.dumps(shelf.collect())) == shelf.shelf(), 'a game, a world or a tag changed. Run: python -m backend.games.shelf'


def test_only_words_from_the_vocabulary_are_used():
    words, unknown = shelf.vocab(), []
    for name, world in shelf.shelf()['worlds'].items():
        assert world['kinds'] and world['actions'] and world['models'] and world['topics'] and world['tone'] in words['tone'], name
        for place in [world, *world['kinds'].values()]:
            for field in ('actions', 'models', 'topics', 'numbers', 'places', 'moods'):
                unknown += [f'{name}.{field}: {tag}' for tag in place.get(field, []) if tag not in words[field]]
    assert unknown == []


def test_every_kind_a_game_uses_has_a_card_with_its_blanks_and_a_real_round():
    for name, world in shelf.shelf()['worlds'].items():
        for kind, blank in world['kinds'].items():
            item = shelf.card(name, kind)
            assert item['does'] and item['fill'], f'{name}.{kind}'
            assert not blank['games'] or item['roundExample'], f'{name}.{kind} has games but no example'


def test_pieces_have_real_names():
    source = ''.join((SHELLS / f'{name}.js').read_text(encoding='utf-8') for name in ('core', 'look', 'pieces')) + (frame.KIT_DIR / 'kit.js').read_text(encoding='utf-8')
    for name in shelf.shelf()['pieces']:
        assert re.search(rf'\b{name.split(".")[1]}\s*[:=(]', source), name


@pytest.mark.parametrize('skill', [key for key, item in sorted(SKILLS.items()) if item.get('subject') == 'Math' and str(item.get('grade')) in shelf._GRADES])
def test_every_math_skill_to_grade_8_finds_a_world(skill):
    found = shelf.find(SKILLS[skill])
    assert found, skill
    if any(item['skill'] == skill for item in shelf.shelf()['games'].values()):
        assert skill in shelf.shelf()['worlds'][found[0]['world']]['skills'], f'{skill} has its own game, but {found[0]} came first'


# Pages as children bring them, without a skill code: (grade, what the page is called, questions, the topic the best world must teach).
PAGES = [
    ('K', 'Count to tell how many', ['How many apples? Circle the number.', 'Count the stars. Write how many.'], 'counting'),
    ('1', 'Add within 20', ['8 + 5 = __', '9 + 7 = __', '6 + 8 = __'], 'addition'),
    ('1', 'Tell time to the hour and half hour', ['What time does the clock show?', 'Draw hands for half past 4.'], 'time'),
    ('2', 'Subtract within 100', ['63 - 28 = __', 'Mia had 54 stickers. She gave away 19. How many are left?'], 'subtraction'),
    ('2', 'Count coins', ['You have 2 quarters, 1 dime and 3 pennies. How many cents?', 'Which coins make 40¢?'], 'money'),
    ('2', 'Even and odd numbers', ['Is 14 even or odd?', 'Circle the odd numbers: 7, 12, 15, 18'], 'even-odd'),
    ('3', 'Multiply using arrays', ['Draw an array for 4 × 6.', 'There are 5 rows with 7 chairs. How many chairs?'], 'multiplication'),
    ('3', 'Division as sharing', ['24 ÷ 6 = __', '18 cookies are shared equally by 3 friends. How many does each get?'], 'division'),
    ('3', 'Area and perimeter of rectangles', ['Find the perimeter of a rectangle 6 cm long and 4 cm wide.', 'What is the area?'], 'area-perimeter'),
    ('3', 'Fractions on a number line', ['Show 3/4 on the number line.', 'Where is 5/4?'], 'fractions'),
    ('4', 'Compare fractions', ['Which is greater, 2/3 or 3/5?', 'Write <, > or =: 3/8 __ 1/2'], 'fractions'),
    ('4', 'Multi-digit multiplication', ['48 × 6 = __', '23 × 45 = __'], 'multiplication'),
    ('4', 'Measure angles with a protractor', ['Measure the angle in degrees.', 'Draw an angle of 65°.'], 'angles'),
    ('4', 'Round multi-digit numbers', ['Round 4,682 to the nearest hundred.', 'Round 37,519 to the nearest thousand.'], 'rounding-estimating'),
    ('5', 'Add and subtract decimals', ['3.4 + 1.08 = __', '7.2 - 2.75 = __'], 'decimals'),
    ('5', 'Volume of prisms', ['Find the volume of a box 4 cm by 3 cm by 5 cm.'], 'volume-surface-area'),
    ('5', 'Plot points', ['Plot (3, 4) and (0, 5) on the coordinate plane.', 'What are the coordinates of point A?'], 'coordinate-plane'),
    ('5', 'Order of operations', ['3 + 4 × 2 = __', '(8 - 3) × 6 = __'], 'order-of-operations'),
    ('6', 'Ratios and unit rates', ['6 pens cost $9. What is the cost per pen?', 'The ratio of cats to dogs is 3:2.'], 'ratios-rates'),
    ('6', 'Percent of a number', ['What is 25% of 80?', 'A shirt is $40 with a 15% discount.'], 'percents'),
    ('6', 'One-step equations', ['Solve x + 7 = 15.', 'Solve 4n = 36.'], 'equations'),
    ('6', 'Mean, median and mode', ['Find the mean of 4, 8, 6, 10.', 'What is the median?'], 'statistics'),
    ('7', 'Add and subtract integers', ['-5 + 8 = __', '3 - (-4) = __'], 'negative-numbers'),
    ('7', 'Circumference and area of circles', ['Find the circumference of a circle with radius 5 cm.'], 'circles'),
    ('7', 'Probability of simple events', ['A bag has 3 red and 5 blue marbles. What is the probability of red?'], 'probability'),
    ('8', 'Slope of a line', ['Find the slope of the line through (1, 2) and (3, 8).', 'y = 3x - 2'], 'linear-relationships'),
    ('8', 'Pythagorean theorem', ['A right triangle has legs 6 and 8. Find the hypotenuse.'], 'pythagorean'),
    ('8', 'Scientific notation', ['Write 45,000 in scientific notation.', '3.2 × 10^5 = __'], 'scientific-notation'),
    ('8', 'Systems of equations', ['Solve the system: y = 2x + 1, y = x + 4.'], 'systems'),
    ('8', 'Rotations and reflections', ['Reflect the triangle over the y-axis.', 'Rotate it 90°.'], 'transformations'),
    ('Algebra 1', 'Solve systems of linear equations by graphing', ['Graph y = 2x - 1 and y = -x + 5. Where do they meet?'], 'systems'),
    ('Geometry', 'Similar triangles', ['The triangles are similar. Find x.', 'What is the scale factor?'], 'similarity-scale'),
]


@pytest.mark.parametrize('grade,name,questions,topic', PAGES, ids=[item[1] for item in PAGES])
def test_a_real_page_brings_back_a_world_about_the_same_thing(grade, name, questions, topic):
    found = shelf.find({'grade': grade, 'subskill': name}, {'questions': questions})
    best = shelf.shelf()['worlds'][found[0]['world']]['kinds'][found[0]['kind']]
    assert topic in best['topics'], found[:3]
    assert not best['grades'] or grade not in shelf._GRADES or shelf._near(grade, best['grades']) <= 1, found[0]


def test_a_page_of_homework_leans_the_choice():
    skill = {'subskill_id': 'none', 'grade': '5', 'subskill': 'Add and subtract'}
    fractions = shelf.find(skill, {'questions': ['What is 3/4 + 1/8?', 'Lee ate 2/3 of a pizza. How much is left?']})
    decimals = shelf.find(skill, {'questions': ['What is 3.4 + 1.08?', 'Round 2.36 to the nearest tenth.']})
    assert 'fractions' in shelf.shelf()['worlds'][fractions[0]['world']]['topics'] and 'decimals' in shelf.shelf()['worlds'][decimals[0]['world']]['topics']
    assert shelf.read_page(skill, {'questions': ['There are 1,250 seats and 48 rows.']})['largest'] == 1250


def test_the_writer_gets_other_worlds_the_second_time_and_pieces_when_no_world_was_made_for_the_skill():
    skill = SKILLS['7.RP.A.3-2']
    first = prompts.draft_user(skill)
    second = prompts.draft_user(skill, context=[{'title': 'A', 'premise': 'B', 'idea': 'C', 'world': item['shell']} for item in first['worlds']])
    assert not {item['shell'] for item in first['worlds']} & {item['shell'] for item in second['worlds'] if not item.get('usedBefore')} and 'pieces' not in first and len(second['worlds']) > 1
    algebra = prompts.draft_user({'subskill_id': 'A-REI.C.6-9', 'subject': 'Math', 'grade': 'Algebra 1', 'subskill': 'Solve systems of linear equations by graphing'}, homework={'questions': ['Two boats leave the harbor. When do they meet?']})
    assert algebra['worlds'] and any(item.get('piece') == 'P.boat' for item in algebra['pieces']) and all('inside a world' != shelf.shelf()['pieces'].get(item.get('piece'), {}).get('where') for item in algebra['pieces'])


def test_the_writer_reads_the_kit_without_the_notes_on_shells_it_was_not_offered():
    kit = prompts.kit_reference()
    assert len(kit) < 32_000 and 'each shell' not in kit and 'What every shell understands' in kit and 'What the robot proves' in kit


def test_the_kits_own_scene_example_is_a_clean_game():
    code = re.search(r'A complete own scene\..*?```js\n(.*?)```', prompts.kit_reference(), re.S)[1]
    assert checks.static_issues(code) == [] and frame.shell_assets(code)


def test_a_page_with_quarters_does_not_go_to_a_world_without_quarters():
    page = {'questions': ['You have 2 quarters, 1 dime and 3 pennies. How many cents?', 'A sticker costs 65¢. Which coins can you use?']}
    assert 'quarter' in shelf.shelf()['worlds']['bank']['notFor']
    assert shelf.find(SKILLS['2.MD.C.8-2'], page)[0]['world'] == 'coinwash' and shelf.find(SKILLS['2.MD.C.8-2'])[0]['world'] == 'bank'


def test_a_repair_knows_the_world_the_game_is_played_in():
    class Draft:
        title, emoji, premise, idea, css, code = 'A', 'B', 'C', 'D', '', "Sidekick.game(Sidekick.shell({ shell: 'fence', rounds: [] }));"
    assert 'Round keys' in prompts.repair_user(SKILLS['3.MD.D.8-1'], Draft, ['x'])['world']['howToFill'] and prompts.review_user(SKILLS['3.MD.D.8-1'], Draft, None)['world']['shell'] == 'fence'
    Draft.code = 'Sidekick.game({});'
    assert 'world' not in prompts.repair_user(SKILLS['3.MD.D.8-1'], Draft, ['x'])


def test_a_game_with_its_own_scene_can_borrow_pieces():
    code = "const { P, fx } = Sidekick.shell.kit; Sidekick.game({ title: 'Boat', rounds: [] });"
    assets = frame.shell_assets(code)
    assert 'K.P = P' in assets and 'S.shell.add(' not in assets.replace('S.shell.add = ', '') and frame.shell_assets('Sidekick.game({});') == ''
    assert shelf.world_of("Sidekick.game(Sidekick.shell({ shell: 'goorun', rounds: [] }));") == 'goorun' and shelf.world_of(code) is None


def test_tags_alone_find_worlds_and_pieces():
    found = shelf.find(topics=['fractions'], models=['number-line'], grade=4)
    assert found and all('fractions' in shelf.shelf()['worlds'][item['world']]['topics'] for item in found[:2])
    assert shelf.find(topics=['fractions'], models=['number-line'], grade=4, avoid=[found[0]['world']])[0]['world'] != found[0]['world']
    assert any(item.get('piece') == 'P.boat' for item in shelf.pieces('a boat on the sea'))
    assert any(item.get('picture') == '🍕' for item in shelf.pieces('pizza'))
