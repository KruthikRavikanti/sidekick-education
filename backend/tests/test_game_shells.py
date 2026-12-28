"""Game shells (Sidekick.shell) ship inside the kit, and every shell has a reference game the robot can win."""
import os

import pytest

from backend.games import checks, frame, prompts
from backend.games.robot import RobotUnavailable, failures, run_robot

SHELL_GAMES = {item['slug']: item for item in prompts._load(prompts.ROOT / 'data' / 'games' / 'shells')}
# Playing all of them takes about 28 minutes, longer than CI has. By default the robot plays one game from every third shell;
# set SIDEKICK_GAMES_VERIFY_LIBRARY=1 to play every game, as after any change to a shell, core.js, look.js or the kit.
FIRST_OF_SHELL = {SHELL_GAMES[slug]['shell']: slug for slug in sorted(SHELL_GAMES, reverse=True)}
SAMPLE = {FIRST_OF_SHELL[shell] for shell in sorted(FIRST_OF_SHELL)[::3]}
PLAY_ALL = bool(os.environ.get('SIDEKICK_GAMES_VERIFY_LIBRARY'))


def test_a_page_carries_only_the_shell_its_game_names():
    kitchen = frame.shell_assets(SHELL_GAMES['order-up-same-amount']['code'])
    assert "S.shell.add('kitchen'" in kitchen and "S.shell.add('rescue'" not in kitchen and 'S.shell = function' in kitchen
    assert frame.shell_assets('Sidekick.game(Sidekick.play({ kind: "type" }));') == ''
    assert 'S.shell = function' not in frame.kit_assets()[1]


def test_every_shell_has_a_reference_game():
    assert SHELL_GAMES, 'data/games/shells has no reference game'
    assert {item['shell'] for item in SHELL_GAMES.values()} == {'shootout', 'kitchen', 'rescue', 'clinic', 'train', 'gallery', 'drive', 'pitstop', 'recycle', 'clocktower', 'dispatcher', 'oven', 'deli', 'dayline', 'scale', 'mixer', 'storybook', 'candy', 'bank', 'rocket', 'movers', 'bus', 'picnic', 'stage', 'eggs', 'garden', 'choco', 'golf', 'smoothie', 'shapes', 'vote', 'fence', 'hills', 'tank', 'snail', 'stickers', 'zap', 'munch', 'blanket', 'reader', 'news', 'wordlab', 'burger', 'comic', 'wordtrain', 'feelings', 'casefile', 'ladybug', 'hotel', 'duel', 'blockzoo', 'frog', 'lemonade', 'pizza', 'mirror', 'machine', 'junk', 'dragon', 'wand', 'heist', 'tiny', 'balloon', 'lunchbox', 'ramp', 'towers', 'giftwrap', 'toys', 'zip', 'frosting', 'wheel', 'snip', 'jelly', 'corners', 'socks', 'vending'}


@pytest.mark.parametrize('slug', sorted(SHELL_GAMES))
def test_shell_reference_games_are_clean(slug):
    game = SHELL_GAMES[slug]
    assert checks.static_issues(game['code'], game['css']) == []
    assert 'Sidekick.shell(' in game['code'] and game['title'] in game['code']
    assert 3 <= len(game['title']) <= 60 and 10 <= len(game['premise']) <= 180 and game['emoji'] and game['idea']
    assert '\u2014' not in game['code'] + game['premise'] + game['idea']


@pytest.mark.parametrize('slug', sorted(SHELL_GAMES))
def test_shell_reference_games_pass_the_real_robot(slug):
    if not PLAY_ALL and slug not in SAMPLE:
        pytest.skip('set SIDEKICK_GAMES_VERIFY_LIBRARY=1 to play every shell game')
    try:
        report = run_robot(SHELL_GAMES[slug]['code'], SHELL_GAMES[slug]['css'])
    except RobotUnavailable as error:
        pytest.skip(f'robot player not available here: {error}')
    assert report['passed'], failures(report)
    assert report['stats']['randomWins'] * 3 <= report['stats']['randomTrials']


@pytest.mark.parametrize('dish', ['pizza', 'smoothie', 'cake'])
def test_the_kitchen_can_be_won_with_each_dish_alone(dish):
    code = SHELL_GAMES['order-up-same-amount']['code']
    assert 'shell: "kitchen",' in code
    try:
        report = run_robot(code.replace('shell: "kitchen",', 'shell: "kitchen", dishes: ["%s"],' % dish))
    except RobotUnavailable as error:
        pytest.skip(f'robot player not available here: {error}')
    assert report['passed'], failures(report)


@pytest.mark.parametrize('crew', ['truck', 'helicopter', 'boat'])
def test_the_rescue_can_be_won_with_each_crew_alone(crew):
    code = SHELL_GAMES['fire-rescue-longer-or-shorter']['code']
    assert 'shell: "rescue",' in code
    try:
        report = run_robot(code.replace('shell: "rescue",', 'shell: "rescue", crews: ["%s"],' % crew))
    except RobotUnavailable as error:
        pytest.skip(f'robot player not available here: {error}')
    assert report['passed'], failures(report)


TANK_GAME = """Sidekick.game(Sidekick.shell({ shell: "rescue", title: "Fire Rescue: Tank Check", premise: "Fill the tank to the amount on the order.",
  outro: "Equivalent fractions cover the same amount.", hint: "Fill the same amount as the fraction says.", tag: "adds_same_to_top_and_bottom",
  rounds: [
    { station: "tank", order: [1, 2], parts: 4, ans: 2, trap: 3, why: "Three fourths is more than one half." },
    { station: "tank", order: [1, 3], parts: 6, ans: 2, trap: 4, why: "Four sixths is more than one third." },
    { station: "tank", order: [3, 4], parts: 8, ans: 6, trap: 7 },
  ] }));"""


def test_the_rescue_tank_station_can_be_won():
    try:
        report = run_robot(TANK_GAME)
    except RobotUnavailable as error:
        pytest.skip(f'robot player not available here: {error}')
    assert report['passed'], failures(report)


@pytest.mark.parametrize('ward', ['pets', 'toys', 'robots'])
def test_the_clinic_can_be_won_with_each_ward_alone(ward):
    code = SHELL_GAMES['clinic-equal-groups']['code']
    assert 'shell: "clinic",' in code
    try:
        report = run_robot(code.replace('shell: "clinic",', 'shell: "clinic", wards: ["%s"],' % ward))
    except RobotUnavailable as error:
        pytest.skip(f'robot player not available here: {error}')
    assert report['passed'], failures(report)


def test_the_clinic_bottle_station_can_be_won():
    code = TANK_GAME.replace('shell: "rescue"', 'shell: "clinic"').replace('station: "tank"', 'station: "bottle"').replace('Fire Rescue: Tank Check', 'Clinic: Bottle Check')
    try:
        report = run_robot(code)
    except RobotUnavailable as error:
        pytest.skip(f'robot player not available here: {error}')
    assert report['passed'], failures(report)


@pytest.mark.parametrize('ride', ['steam', 'bullet', 'mountain'])
def test_the_train_can_be_won_with_each_train_alone(ride):
    code = SHELL_GAMES['train-trip-jumps']['code']
    assert 'shell: "train",' in code
    try:
        report = run_robot(code.replace('shell: "train",', 'shell: "train", trains: ["%s"],' % ride))
    except RobotUnavailable as error:
        pytest.skip(f'robot player not available here: {error}')
    assert report['passed'], failures(report)


ORDER_GAME = """Sidekick.game(Sidekick.shell({ shell: "train", title: "Train Trip: Order Check", premise: "Put the cars on the track in order, smallest first.",
  outro: "With the same top number, a bigger bottom number means smaller pieces.", hint: "Which pieces are smallest?", tag: "bigger_denominator_is_bigger",
  rounds: [
    { station: "order", cars: ["{1/2}", "{1/8}", "{1/4}"], ask: "Put the cars in order, smallest first.", ans: ["{1/8}", "{1/4}", "{1/2}"], trap: ["{1/2}", "{1/4}", "{1/8}"], why: "Eighths are smaller pieces than halves." },
    { station: "order", cars: ["{1/3}", "{1/6}", "{1/2}"], ask: "Put the cars in order, smallest first.", ans: ["{1/6}", "{1/3}", "{1/2}"], trap: ["{1/2}", "{1/3}", "{1/6}"], why: "Sixths are smaller pieces than thirds." },
    { station: "order", cars: ["{1/4}", "{1/2}", "{1/10}", "{1/5}"], ask: "Put the cars in order, smallest first.", ans: ["{1/10}", "{1/5}", "{1/4}", "{1/2}"], trap: ["{1/2}", "{1/4}", "{1/5}", "{1/10}"] },
  ] }));"""


def test_the_train_order_station_can_be_won():
    try:
        report = run_robot(ORDER_GAME)
    except RobotUnavailable as error:
        pytest.skip(f'robot player not available here: {error}')
    assert report['passed'], failures(report)


@pytest.mark.parametrize('paint', ['sunset', 'ocean', 'garden'])
def test_the_gallery_can_be_won_with_each_paint_alone(paint):
    code = SHELL_GAMES['art-gallery-rows-and-columns']['code']
    assert 'shell: "gallery",' in code
    try:
        report = run_robot(code.replace('shell: "gallery",', 'shell: "gallery", paints: ["%s"],' % paint))
    except RobotUnavailable as error:
        pytest.skip(f'robot player not available here: {error}')
    assert report['passed'], failures(report)


MIRROR_GAME = """Sidekick.game(Sidekick.shell({ shell: "gallery", title: "Art Gallery: Mirror Check", premise: "Paint the mirror picture on the other side of the line.",
  outro: "A mirror picture is flipped, not slid.", hint: "Squares next to the line stay next to the line.", tag: "slides_instead_of_flips",
  rounds: [
    { station: "mirror", cols: 6, rows: 4, pattern: [[0, 0], [1, 0], [0, 1], [2, 3]], ask: "Paint the mirror picture on the other side of the red line." },
    { station: "mirror", cols: 6, rows: 4, pattern: [[2, 0], [2, 1], [1, 1], [0, 3]], ask: "Paint the mirror picture on the other side of the red line." },
    { station: "mirror", cols: 8, rows: 4, pattern: [[0, 0], [1, 1], [2, 2], [3, 2], [0, 3]], ask: "Paint the mirror picture on the other side of the red line." },
  ] }));"""


def test_the_gallery_mirror_station_can_be_won():
    try:
        report = run_robot(MIRROR_GAME)
    except RobotUnavailable as error:
        pytest.skip(f'robot player not available here: {error}')
    assert report['passed'], failures(report)
