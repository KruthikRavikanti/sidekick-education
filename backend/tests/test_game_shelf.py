"""The shelf: every world, kind of round and piece has tags, and the right ones come back for a skill or for a page of homework."""
import json
import re

import pytest

from backend.games import frame, prompts, shelf

SHELLS = frame.KIT_DIR / 'shells'
FILES = {path.stem for path in SHELLS.glob('*.js')} - {'core', 'look', 'pieces'}
SKILLS = {item['subskill_id']: item for item in json.loads((prompts.ROOT / 'data' / 'sidekick_skill_map_v2.json').read_text(encoding='utf-8'))}


def test_every_world_and_game_is_on_the_shelf():
    everything = shelf.shelf()
    assert set(everything['worlds']) == FILES
    assert set(everything['games']) == {path.parent.name for path in shelf.GAMES.glob('*/game.js')}, 'run: python -m backend.games.shelf'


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


def test_a_page_of_homework_leans_the_choice():
    skill = {'subskill_id': 'none', 'grade': '5', 'subskill': 'Add and subtract'}
    fractions = shelf.find(skill, {'questions': ['What is 3/4 + 1/8?', 'Lee ate 2/3 of a pizza. How much is left?']})
    decimals = shelf.find(skill, {'questions': ['What is 3.4 + 1.08?', 'Round 2.36 to the nearest tenth.']})
    assert 'fractions' in shelf.shelf()['worlds'][fractions[0]['world']]['topics'] and 'decimals' in shelf.shelf()['worlds'][decimals[0]['world']]['topics']
    assert shelf.read_page(skill, {'questions': ['There are 1,250 seats and 48 rows.']})['largest'] == 1250


def test_tags_alone_find_worlds_and_pieces():
    found = shelf.find(topics=['fractions'], models=['number-line'], grade=4)
    assert found and all('fractions' in shelf.shelf()['worlds'][item['world']]['topics'] for item in found[:2])
    assert shelf.find(topics=['fractions'], models=['number-line'], grade=4, avoid=[found[0]['world']])[0]['world'] != found[0]['world']
    assert any(item.get('piece') == 'P.boat' for item in shelf.pieces('a boat on the sea'))
    assert any(item.get('picture') == '🍕' for item in shelf.pieces('pizza'))
