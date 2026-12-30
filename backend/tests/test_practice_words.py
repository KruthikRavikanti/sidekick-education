"""Everything a family can read in the question bank is plain, finished text, and what it says is true."""
import re
from fractions import Fraction
from itertools import permutations

import pytest

from backend.practice import answers, bank, check
from backend.tests.test_practice import everything, solve
from backend.tests.test_practice_boards import worth

BANK = list(everything())
FRACTION = r'\{[^{}|]+\|[^{}|]+\}'   # {3|4} is drawn as a stacked fraction


def texts(q):
    """(where, text) for every piece of text in a question."""
    yield from ((name, q[name]) for name in ('prompt', 'say', 'answerShown', 'pictureAlt', 'pictureNote') if q.get(name))
    yield from (('sayCards', line) for line in q.get('sayCards') or [])

    def walk(where, item):
        if isinstance(item, str):
            yield where, item
        elif isinstance(item, dict):
            for key, inner in item.items():
                if key not in ('id', 'picture'):
                    yield from walk(f'{where}.{key}', inner)
        elif isinstance(item, list):
            for inner in item:
                yield from walk(where, inner)
    yield from walk('setup', q['setup'])


JUNK = {
    'an unfinished word': r'(?i)\b(?:undefined|null|nan|todo|tbd|lorem|ipsum|xxx|invalid|traceback)\b',
    'a brace that is not a fraction': r'[{}]',
    'code or markup': r'\\|`|\*\*|</?[a-z]+>|&[a-z]+;|\$\{|%s|\bx\d{2}\b',
    'a long dash': r'[—–]',
    'straight quotes': r'''["']''',
    'a gap that is not one': r'\s\s|^\s|\s$|\s[,;:](?:\s|$)|[a-z] [.!?](?:\s|$)',
    'doubled marks': r'[,;:]\s*[,;:.!]|[.!?][.!](?!\.)|\?[.!]|!\?',
    'an underscore that is not a blank': r'(?<!_)_{1,2}(?!_)|_{4,}',
    'a or an': r'(?:\ba|(?:^|[.?!] )A) (?:8|11|18|8\d|8\d\d|[aei]\w*|o(?!ne)\w*|u(?!ni|se)\w*)\b|\b[Aa]n (?:[1-79]|10|[b-df-gj-np-tv-z]\w*)\b',
    'one of many': r'(?<![\d,.|/{}−^-])(?<!and )\b1 (?:cubes|squares|rows|balls|stars|dots|bags|plates|sticks|dimes|nickels|pennies|quarters|cents|dollars|cups|liters|grams|kilograms|meters|'
                   r'centimeters|kilometers|miles|feet|inches|yards|pounds|ounces|hours|minutes|seconds|degrees|sides|corners|angles|faces|tens|ones|hundreds|units|votes|books|parts)\b',
}


def test_no_text_in_the_bank_looks_broken():
    off = []
    for q in BANK:
        for where, text in texts(q):
            plain = re.sub(r'\b(Pattern|Class|Team|Group) [AB]\b', r'\1', re.sub(FRACTION, '{n}', text).replace('{n}', '½')).replace('...', '…').replace('a.m.', 'am').replace('p.m.', 'pm')
            # A ? can stand for a number: "8 − 5 = ?; 12 − ? = 4".
            plain = re.sub(r'(?<=marked with )\?|(?<![a-z)”])\?', 'n', plain) if '=' in plain or 'marked' in plain else plain
            off += [(q['id'], where, name, text) for name, looks in JUNK.items() if re.search(looks, plain)]
            if text.count('“') != text.count('”') or text.count('(') != text.count(')') and not re.fullmatch(r'[()]', text):
                off.append((q['id'], where, 'an open quote or bracket', text))
    assert off == [], off[:20]


def test_the_names_of_topics_and_skills_are_finished_too():
    for grade in bank.grades():
        for unit in grade['units']:
            names = [unit['name'], *(topic.get(key) or '' for topic in unit['topics'] for key in ('name', 'teacherName', 'example')), *(skill['name'] for topic in unit['topics'] for skill in topic['skills'])]
            for name in names:
                plain = re.sub(FRACTION, '½', name)
                for what in ('an unfinished word', 'a brace that is not a fraction', 'code or markup', 'a long dash', 'doubled marks'):
                    assert not re.search(JUNK[what], plain.replace('...', '…')), (what, name)


def test_what_is_read_out_loud_has_no_signs_in_it():
    """A voice skips a sign or names it: "|13|" is the absolute value of 13."""
    off = [(q['id'], q['say']) for q in BANK if re.search(r'[{}|°×÷−+=<>_%$≤≥²³⁴]', q['say'])]
    off += [(q['id'], line) for q in BANK if q['grade'] in ('K', '1', '2') for line in q.get('sayCards') or [] if re.search(r'[{}|°×÷−+=<>_%$]', line)]
    off += [(q['id'], q['say']) for q in BANK if re.search(r'\bdegrees angle\b', q['say'])]
    assert off == []


def test_an_answer_line_for_every_puzzle_reads_like_a_sentence_part():
    """What "You said" shows for a right answer, and for one of everything."""
    for q in BANK:
        line = check.in_words(q, answers.accept(q, solve(q)))
        plain = re.sub(FRACTION, '½', line)
        assert not re.search(r'[{}]|\s\s|[,;:]\s*[,;]|\?\.', plain), (q['id'], line)
        if q['element'] in ('number_tiles', 'fill_to', 'ruler', 'coins', 'share', 'sticks'):
            assert not re.search(JUNK['one of many'], line), (q['id'], line)


@pytest.mark.parametrize('count,words,said', [
    (1, 'inches', 'inch'), (5, 'inches', 'inches'), (1, 'square units', 'square unit'), (1, 'miles per hour', 'mile per hour'), (4, 'mile', 'miles'), ('1/2', 'mile', 'mile'), (1, 'cubic cm', 'cubic cm'), (1, '', '')])
def test_a_unit_goes_with_its_number(count, words, said):
    assert check.units(count, words) == said


def test_digits_put_in_one_by_one_read_as_one_number():
    q = next(q for q in BANK if q['prompt'] == 'Fill in the missing digits.')
    assert check.in_words(q, q['right']) == q['answerShown'] and not re.search(r'\d \d', q['answerShown'])
    row = next(q for q in BANK if q['element'] == 'card_drop' and q['prompt'] == 'Fill in the missing numbers.')
    assert check.in_words(row, row['right']) == row['answerShown'] and ', ' in row['answerShown']


# ------------------------------------------------------------------ what it says is true

def test_the_right_guesses_are_the_closest_ones():
    met = 0
    for q in BANK:
        if q['element'] != 'match_pairs' or 'good guess' not in q['prompt']:
            continue
        left, right = ({card['id']: card['text'] for card in q['setup'][side]} for side in ('left', 'right'))
        exact = {}
        for card, text in left.items():
            part = re.fullmatch(r'(\d+)% of ([\d,]+)', text)
            exact[card] = Fraction(int(part[1]), 100) * int(part[2].replace(',', '')) if part else worth(text)
        off_by = {order: sum(abs(worth(right[guess].removeprefix('About ')) - exact[card]) for card, guess in zip(left, order)) for order in permutations(right, len(left))}
        best, second = sorted(off_by, key=off_by.get)[:2]
        met += 1
        assert dict(zip(left, best)) == q['right'] and off_by[second] > 1.1 * off_by[best], (q['id'], left, right)
    assert met > 40


def test_ten_times_the_one_before_means_every_time():
    for q in BANK:
        if q['prompt'].startswith('Each one is worth 10 times the one before'):
            cards = {card['id']: worth(card['text']) for card in q['setup']['cards']}
            row = [cards[card] for card in q['right']]
            assert all(after == 10 * before for before, after in zip(row, row[1:])), q['id']


def test_a_row_with_no_pattern_has_nothing_that_repeats():
    for q in BANK:
        if q['prompt'] != 'Does it have a part that repeats?':
            continue
        bins = {place['id']: place['text'] for place in q['setup']['bins']}
        for card in q['setup']['cards']:
            row = card['text'].split(', ')
            twice = any(row[at:at + size] == row[at + size:at + 2 * size] for size in (2, 3) for at in range(len(row) - 2 * size + 1))
            pairs = sum(one == other for one, other in zip(row, row[1:]))
            assert (twice or pairs > 1 or row == row[::-1]) == (bins[q['right'][card['id']]] == 'It repeats'), (q['id'], card['text'])


def test_a_child_is_never_asked_to_choose_between_a_square_and_a_rectangle():
    assert [q['id'] for q in BANK if q['element'] == 'sort_bins' and {'Squares', 'Rectangles'} <= {place['text'] for place in q['setup']['bins']}] == []


def test_a_miss_told_to_the_lesson_reads_cleanly():
    """The words a lesson about a missed puzzle starts from, for a wrong answer to every sorting, tapping, matching and number puzzle."""
    seen = 0
    for q in everything():
        right = q['right']
        if q['element'] in ('sort_bins', 'match_pairs'):
            card = next(iter(right))
            wrong = {**right, card: next(item['id'] for item in q['setup'].get('bins') or q['setup']['right'] if item['id'] != right[card])}
        elif q['element'] == 'tap_all':
            wrong = right[:-1]
        elif q['element'] == 'number_tiles':
            wrong = ['999999'] * len(q['setup']['boxes'])
        else:
            continue
        seen += 1
        for text in check.missed(q, wrong).values():
            assert text is not None and not re.search(r'\?[.?]|(?<!\.)\.\.(?!\.)|,,|[{}_]|undefined|null', text), (q['id'], text)
    assert seen > 3000
