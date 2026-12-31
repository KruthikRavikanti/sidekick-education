"""What a play is made of: no example gives a round away, a second play is another set of puzzles, and every finished game gets its turn."""
import json
import shutil
import subprocess

import pytest

from backend.games import frame, library, prompts
from backend.gap.catalog import get_subskill, seed_catalog
from backend.gap.reducer import strong_play
from backend.tests.test_games import FROG, family, games_on, store, upload  # noqa: F401  (fixtures and helpers)
from backend.tests.test_games_practice import finish, practice, start

ROOT = prompts.ROOT
SHELL_GAMES = {item['slug']: item for item in prompts.load_worlds()}
FRACTIONS = '3.NF.A.1-2'
# Games that open without an example the first time, because anything they could show would be one of the child's own rounds.
NOTHING_ELSE_TO_SHOW = {
    'coin-wash-coin-values',         # there are three coins, and the game asks about all of them
    'ice-palace-fill-the-room',      # its first round is "make 1 cube"
    'melon-ninja-half-and-quarter',  # all six pairs of a shape and a word are played
    'shape-club-all-the-bands',      # only when the parallelogram comes last
}
# The five stories are one story each, so they read the same every time.
ONE_STORY = {slug for slug in SHELL_GAMES if slug.startswith('storybook-')}


@pytest.fixture(scope='module')
def deals():
    if not shutil.which('node'):
        pytest.skip('Node.js is needed to deal the games')
    done = subprocess.run(['node', 'scripts/game-deals.mjs'], cwd=ROOT, capture_output=True, text=True, timeout=600)
    assert done.returncode == 0, done.stderr[-2000:]
    return json.loads(done.stdout)


def test_no_example_gives_away_a_round_and_no_line_has_a_leftover_in_it(deals):
    # there are three coins and the game asks about all of them, so its last round has to come back to one
    assert [problem for problem in deals['problems'] if problem[1] != 'coin-wash-coin-values' or 'has just done' not in problem[2]] == []


def test_nearly_every_game_still_opens_with_an_example(deals):
    assert {slug for slug, plays in deals['noExample'].items() if 0 in plays} <= NOTHING_ELSE_TO_SHOW


def test_a_second_play_is_never_the_same_set_of_puzzles(deals):
    assert deals['sameAgain'] == [] and set(deals['ownFrame']) == ONE_STORY


def test_spare_puzzles_go_only_to_the_exact_game_they_were_written_for():
    spares = json.loads((frame.KIT_DIR / 'shells' / 'spares.json').read_text(encoding='utf-8'))
    assert spares and set(spares) <= set(SHELL_GAMES) and all(spares.values())
    slug = sorted(spares)[0]
    ours, _ = frame.build_document(SHELL_GAMES[slug]['code'], seed=7)
    assert 'window.__SK_SPARES = []' not in ours and 'window.__SK_SPARES = [' in ours
    changed, _ = frame.build_document(SHELL_GAMES[slug]['code'] + '\n// written by somebody else', seed=7)
    assert 'window.__SK_SPARES = [];' in changed


def test_the_frame_is_told_which_play_this_is(family, security_context, games_on):
    child, client = family
    store(security_context, status='approved')
    upload(security_context, child)
    first = start(client, FRACTIONS).json()
    page = client.get(f"/api/games/kid/runs/{first['id']}/frame").text
    assert '"play": 0' in page and '"first": null' in page
    finish(client, first)
    security_context.clock.advance(60)
    second = start(client, FRACTIONS).json()
    with security_context.db.transaction() as conn:
        seed = conn.execute('SELECT seed FROM game_runs WHERE id=?', (first['id'],)).fetchone()[0]
    page = client.get(f"/api/games/kid/runs/{second['id']}/frame").text
    assert '"play": 1' in page and f'"first": {seed}' in page


def test_a_game_not_played_yet_comes_before_the_same_one_again(family, security_context, games_on):
    child, client = family
    titles = {store(security_context, status='approved', code=FROG + f'\n// game {name}', origin='model_generated'): name for name in 'abc'}
    with security_context.db.transaction() as conn:   # the title tells two games apart; two texts with one title are one game, improved
        for version_id, name in titles.items():
            conn.execute('UPDATE game_versions SET title=? WHERE id=?', (f'Game {name}', version_id))
    upload(security_context, child)
    played = []
    for _ in range(4):
        # The card on the home screen shows the very game that Play starts.
        shown = practice(client)['items'][0]['game']
        run = start(client, FRACTIONS).json()
        with security_context.db.transaction() as conn:
            version = conn.execute('SELECT game_version_id FROM game_runs WHERE id=?', (run['id'],)).fetchone()[0]
        assert shown['title'] == run['game']['title']
        played.append(titles[version])
        finish(client, run, {'rounds': [], 'solo': {'solved': True, 'firstTry': False, 'attempts': 4, 'mistakes': []}, 'ms': 1000})
        security_context.clock.advance(86400)
    assert sorted(played[:3]) == ['a', 'b', 'c'] and played[3] == played[0]


def test_every_shipped_game_can_be_offered_and_the_testers_favorite_comes_first(security_context):
    by_skill = {}
    for game in prompts.load_shipped():
        by_skill.setdefault(game['subskillId'], []).append(game)
    several = {skill: games for skill, games in by_skill.items() if len(games) > 1}
    assert sum(len(games) - 1 for games in several.values()) >= 80
    skill, games = max(several.items(), key=lambda item: len(item[1]))
    seed_catalog(security_context.db)
    with security_context.db.transaction() as conn:
        subskill = get_subskill(conn, skill)
        for number, game in enumerate(games):
            library.save_version(conn, 1000 + number, subskill, title=game['title'], emoji=game['emoji'], premise=game['premise'], idea=game['idea'], code=game['code'],
                                 css=game['css'], report={'passed': True}, review=None, origin='seed_example', model='test', status='approved')
        # an older text of the same game, replaced since: it stays in the table and is not offered any more
        library.save_version(conn, 999, subskill, title=games[0]['title'], emoji='🎈', premise='old', idea='old', code=games[0]['code'] + '\n// old', css='', report={'passed': True}, review=None,
                             origin='seed_example', model='test', status='approved')
        rows = library._choices(conn, skill, True, True)
        assert sorted(row['title'] for row in rows) == sorted(game['title'] for game in games) and all(row['premise'] != 'old' for row in rows)
        assert library.playable(conn, skill, True)['title'] == games[-1]['title']   # load_shipped puts the favorite last


TAPS = """Sidekick.game({ title: "Pick Two", emoji: "🐸", premise: "Tap the pad that shows two.", outro: "Two is one and one more.", rounds: [
  %s
  { id: "last", phase: "solo", say: "Tap the pad that shows two.", setup: setup, ready: ready, check: check, solution: [{ tap: "two" }], mistakes: [{ tag: "picks_one", when: function (stage) { return stage.get("one").data.on; }, steps: [{ tap: "one" }] }] }
] });
function setup(stage) { ["one", "two"].forEach(function (id, i) { stage.sprite({ id: id, text: id, size: 8, w: 30, h: 16, x: 30 + i * 40, y: 35, data: { on: false }, tap: function () { ["one", "two"].forEach(function (key) { stage.get(key).data.on = key === id; }); stage.changed(); } }); }); }
function ready(stage) { return stage.get("one").data.on || stage.get("two").data.on; }
function check(stage) { return stage.get("two").data.on; }""" % '\n  '.join(
    '{ id: "r%d", phase: "guided", say: "Tap the pad that shows two.", hints: ["Count."], win: "Two!", setup: setup, ready: ready, check: check, solution: [{ tap: "two" }], mistakes: [{ tag: "picks_one", when: function (stage) { return stage.get("one").data.on; }, say: "That is one.", steps: [{ tap: "one" }] }] },' % i for i in (1, 2))


def last_round(tmp_path, *flags):
    if not shutil.which('node'):
        pytest.skip('Node.js is needed to play a game')
    page = tmp_path / 'game.html'
    page.write_text(frame.build_document(TAPS, seed=7)[0], encoding='utf-8')
    done = subprocess.run(['node', 'scripts/game-last-round.mjs', '--file', str(page), *flags], cwd=ROOT, capture_output=True, text=True, timeout=120)
    if done.returncode and 'playwright' in done.stderr.lower():
        pytest.skip('no browser here')
    assert done.returncode == 0, done.stderr[-2000:]
    out = json.loads(done.stdout)
    assert out['errors'] == []
    return out


def test_a_right_answer_after_three_misses_still_counts(tmp_path):
    out = last_round(tmp_path, '--misses', '3')
    assert out['check'] and out['stop'] and 'try again' in out['line']
    assert out['solo'] == {'solved': True, 'firstTry': False, 'attempts': 4, 'mistakes': ['picks_one']}
    assert 'You did it!' in out['card'] and 'You kept trying' in out['card']
    assert strong_play({'rounds': [], 'solo': out['solo']}) is False


def test_a_child_who_stops_is_not_told_they_did_it(tmp_path):
    out = last_round(tmp_path, '--misses', '3', '--stop')
    assert out['solo']['solved'] is False and out['solo']['attempts'] == 3
    assert 'Good trying!' in out['card'] and 'You did it' not in out['card']


def test_finish_waits_for_three_misses_and_a_first_try_is_plain_good_news(tmp_path):
    assert last_round(tmp_path, '--misses', '2')['stop'] is False
    out = last_round(tmp_path, '--misses', '0')
    assert out['solo']['firstTry'] is True and 'You did it!' in out['card'] and 'kept trying' not in out['card']
