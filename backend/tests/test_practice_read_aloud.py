"""Kindergarten to grade 2 hear a card when they tap it: its own words, and nothing for a picture."""
import json
import re
import shutil
import subprocess

import pytest

from backend.accounts.database import ROOT
from backend.tests.test_practice import everything

SIGNS = {'+': ' plus ', '−': ' minus ', '=': ' equals ', '<': ' is less than ', '>': ' is greater than ', '___': ' blank ', '¢': ' cents '}


def cards(q):
    """What can be tapped on the board, in the order it is listed: the cards, then the bins."""
    setup = q['setup']
    listed = [*setup['left'], *setup['right']] if q['element'] == 'match_pairs' else [*(setup.get('cards') or setup.get('pieces') or []), *(setup.get('bins') or [])]
    return [card for card in listed if isinstance(card, dict)]


YOUNG = [q for q in everything() if q['grade'] in ('K', '1', '2') and cards(q)]


def spoken(text):
    """A card's words the way they are said: 3 + ? is "3 plus blank", and a question mark at the very end is "what"."""
    text = re.sub(r'= \?$', '= what', text)
    if not re.search(r'[a-z]\?$', text):
        text = text.replace('?', ' blank ')
    for sign, word in SIGNS.items():
        text = text.replace(sign, word)
    return re.sub(r'[^a-z0-9: ]', '', text.lower()).split()


def test_every_line_is_the_words_of_its_own_card():
    for q in YOUNG:
        words = [card['text'] for card in cards(q) if card.get('text')]
        if words:
            assert [spoken(line) for line in q['sayCards']] == [spoken(text) for text in words], q['id']


@pytest.mark.skipif(not shutil.which('node'), reason='needs Node')
def test_tapping_a_card_says_that_card_and_a_picture_stays_quiet():
    """Runs the page's own cardLine() on every card of every puzzle that is read aloud."""
    script = """import { cardLine } from './components/practice/sound.ts';
        const asked = JSON.parse(await new Response(process.stdin).text());
        console.log(JSON.stringify(asked.map((q) => q.ids.map((id) => cardLine(q, id)))));"""
    asked = [dict(setup=q['setup'], sayCards=q.get('sayCards'), ids=[card['id'] for card in cards(q)]) for q in YOUNG]
    done = subprocess.run(['node', '--no-warnings', '--input-type=module', '-e', script], cwd=ROOT, input=json.dumps(asked), capture_output=True, text=True, timeout=60)
    assert done.returncode == 0, done.stderr
    heard = {q['id']: lines for q, lines in zip(YOUNG, json.loads(done.stdout), strict=True)}
    for q in YOUNG:
        for card, line in zip(cards(q), heard[q['id']], strict=True):
            assert spoken(line) == spoken(card.get('text') or ''), (q['id'], card, line)
    assert heard['K.CC.A.3_set1_q03'] == ['', '', '', '', '4', '9', '8', '12', '5']   # four pictures to count, then the numbers
