"""Every board a child could make, where that can be tried: the right ones are accepted, and the wrong ones are not.

The other bank tests only prove that the listed answers are marked right. These work the question out again from its own
words and cards, build every answer the board can hold, and compare that with what the checker says.
"""
import json
import re
from fractions import Fraction
from itertools import permutations, product

from backend.practice import answers, bank, check


def everything():
    for topic in bank.topics():
        entry = json.loads((bank.DATA / 'questions' / f'{topic}.json').read_text())
        yield from entry['practice']
        yield from entry['spot']
    for unit in bank.units():
        yield from json.loads((bank.DATA / 'units' / f'{unit}.json').read_text())


BANK = list(everything())


def of(*elements):
    return [q for q in BANK if q['element'] in elements]


def accepted(q, answer):
    return check.is_right(q, answers.accept(q, answer)) is True


def numbers(text):
    """The numbers in a question, with 2{1|2} read as two and a half."""
    return [check.value(f'{whole} {part}'.strip()) if part else check.value(whole)
            for whole, part in ((m[1] or '', (m[2] or '').replace('|', '/')) for m in re.finditer(r'(?=[\d{])(\d[\d,]*(?:\.\d+)?)?(?:\{(\d+\|\d+)\})?', text)) if whole or part]


def worth(text):
    """What a card comes to when it is a number or plain arithmetic, or None."""
    text = re.sub(r'(\d*)\{(\d+)\|(\d+)\}', lambda m: f'({m[1] or 0}+{m[2]}/{m[3]})', str(text))
    text = text.replace('−', '-').replace('×', '*').replace('÷', '/').replace(',', '').replace('°', '')
    if not re.fullmatch(r'[\d\s+*/().-]+', text) or not re.search(r'\d', text) or re.search(r'\d\s+\d|\d\(|\)\d', text):
        return None
    try:
        return eval(re.sub(r'\d+\.\d+|\d+', lambda m: f"F('{m[0]}')", text), {'F': Fraction, '__builtins__': {}})   # only digits and signs get here
    except (SyntaxError, TypeError, ZeroDivisionError):
        return None


def true(sentence):
    """Whether a number sentence is true, or None when it is not all numbers."""
    parts = re.split(r'([=<>])', sentence)
    sides = [worth(part) for part in parts[::2]]
    if len(sides) < 2 or None in sides:
        return None
    return all({'=': a == b, '<': a < b, '>': a > b}[sign] for a, b, sign in zip(sides, sides[1:], parts[1::2]))


# ------------------------------------------------------------------ number sentences

# These ask for more than any true sentence: the two hundreds next to a number, the volumes of the boxes in the question,
# the greatest common factor. Each says what else has to hold.
MORE = {
    'next to it': (lambda q: q['topic'] == '3.NBT.A.1', lambda q, used: used[1] - used[0] == (100 if 'hundred' in q['prompt'] else 10)),
    'the volumes': (lambda q: 'Fill in the volumes' in q['prompt'], lambda q, used: used[2] == max(used)
                    and sorted(used[:2]) == sorted((lambda n: [n[0] * n[1] * n[2], n[3] * n[4] * n[5]])(numbers(q['prompt'].replace(' a ', ' '))))),
    'the greatest factor': (lambda q: 'greatest common factor' in q['prompt'], lambda q, used: sorted(n * used[0] for n in used[1:]) == sorted(numbers(q['setup']['line'])[:2])),
    'the same numbers': (lambda q: q['prompt'].startswith('Check that'), lambda q, used: sorted(used) == sorted(numbers(q['prompt'])[:3])),
}


def test_every_true_number_sentence_is_right_and_every_false_one_is_wrong():
    tried, off = 0, []
    for q in of('number_sentence', 'card_drop'):
        line = ' '.join(q['setup']['slots']) if q['element'] == 'number_sentence' else q['setup'].get('line') or ''
        words = {card['id']: card.get('text') or '' for card in q['setup']['cards']}
        if '___' not in line or not re.search('[=<>]', line) or line.count('___') > 4:
            continue
        rule = next((then for when, then in MORE.values() if when(q)), None)
        first = q['right'][0] if q['check'] == 'one of' else q['right']
        written = check.filled(line, [words[card] for card in first])
        # "Now there are 4" is about one number that is not known: any sentence true of that number fits the story.
        unknown = next((n for n in range(500) if true(written.replace('?', str(n)))), None) if '?' in written else None
        for picked in permutations(words, line.count('___')):
            used = [words[card] for card in picked]
            sentence = check.filled(line, used)
            holds = true(sentence.replace('?', str(unknown))) if unknown is not None and '?' in sentence else false_or(sentence, unknown)
            if holds is None:
                continue
            if holds and rule:
                holds = rule(q, [worth(text) for text in used])
            tried += 1
            if accepted(q, list(picked)) != holds:
                off.append((q['id'], sentence, 'refused' if holds else 'accepted'))
    assert off == [] and tried > 7_000, (tried, off[:20])


def false_or(sentence, unknown):
    """A story with a number to find needs its ? in the sentence. Without one, the sentence only has to be true."""
    return False if unknown is not None else true(sentence)


# ------------------------------------------------------------------ boards that are built

def test_every_rectangle_that_fits_the_words_is_right():
    fits = {
        r'Use (\d+) small squares .* with more than 1 row\.': lambda q, n: lambda r, a: r * a == n[0] and r > 1,
        r'Make a rectangle that uses exactly (\d+) squares\.': lambda q, n: lambda r, a: r * a == n[0],
        r'Build a rectangle with an area of (\d+) square units\.': lambda q, n: lambda r, a: r * a == n[0],
        r'Build a rectangle that is (\d+) units around\.': lambda q, n: lambda r, a: 2 * (r + a) == n[0],
        r'A (\d+) by (\d+) rectangle is (\d+) units around\. Build a different': lambda q, n: lambda r, a: 2 * (r + a) == n[2] and sorted((r, a)) != sorted(n[:2]),
        r'Build a rectangle with (\d+) squares, but not 1 row or 1 across\.': lambda q, n: lambda r, a: r * a == n[0] and r > 1 and a > 1,
        r'You have (\d+) chairs\. Set them up in equal rows': lambda q, n: lambda r, a: r * a == n[0] and r > 1 and a > 1,
        r'You have (\d+) .* and (\d+) .*Build a grid': lambda q, n: lambda r, a: sorted((r, a)) == sorted(n[:2]),
        # The part that is colored is what counts, so any rectangle of that size is that much of the square.
        r'The square is cut into (\d+) rows and (\d+) across\. Color ': lambda q, n: lambda r, a: r * a == n[0] * n[1] * n[2] * n[3],
        r'(\d+) rows?,? (?:with|of) (\d+)|(\d+) squares tall and (\d+)': lambda q, n: lambda r, a: [r, a] == n[-2:],
    }
    met, off = set(), []
    for q in of('array'):
        if q['prompt'].startswith('Show '):
            n = numbers(q['prompt'])[:2]
            rule = lambda r, a: [r, a] == n
        else:
            words = next((words for words in fits if re.search(words, q['prompt'])), None)
            if not words or 'Turn it' in q['prompt']:
                continue
            met.add(words)
            rule = fits[words](q, numbers(q['prompt']))
        for rows, across in product(range(1, q['setup']['mostRows'] + 1), range(1, q['setup']['mostAcross'] + 1)):
            if accepted(q, [rows, across]) != rule(rows, across):
                off.append((q['id'], q['prompt'], rows, across))
    assert off == [] and met == set(fits), off[:20]


def test_every_box_that_fits_the_words_is_right():
    met, off = set(), []
    for q in of('cube_box'):
        n, setup = numbers(q['prompt']), q['setup']
        if 'layer' in q['prompt']:
            kind, rule = 'layers', lambda box: box[2] == n[0] and sorted(box[:2]) == sorted(n[1:3])
        elif 'cubes that are {1|2} unit' in q['prompt']:
            kind, rule = 'half units', lambda box: sorted(box) == sorted(2 * side for side in n[:3])
        elif 'cubes long' in q['prompt']:
            kind, rule = 'said', lambda box: list(box) == n
        else:
            kind, rule = 'volume', lambda box: box[0] * box[1] * box[2] == n[0]
        met.add(kind)
        off += [(q['id'], q['prompt'], box) for box in product(*(range(1, setup[most] + 1) for most in ('mostLong', 'mostWide', 'mostTall'))) if accepted(q, list(box)) != rule(box)]
    assert off == [] and met == {'layers', 'half units', 'said', 'volume'}, off[:20]


def test_every_angle_that_fits_the_words_is_right():
    kinds = {'smaller than a right angle': range(1, 90), 'acute': range(1, 90), 'bigger than a right angle': range(91, 180), 'obtuse': range(91, 180)}
    met = set()
    for q in of('angle'):
        kind = next((kind for kind in kinds if kind in q['prompt']), None)
        if q['check'] != 'one of':
            assert not kind, q['id']
            continue
        met.add(kind)
        for size in range(q['setup']['start'] + q['setup']['step'], 180, q['setup']['step']):
            assert accepted(q, [str(size)]) == (size in kinds[kind]), (q['id'], q['prompt'], size)
    assert met == set(kinds)


# ------------------------------------------------------------------ cards that say the same thing

SAME = [   # words that mean one amount
    {'One fourth', 'One quarter', '1 of 4 equal parts'}, {'One half', '1 of 2 equal parts', '2 of 4 equal parts'}, {'Three fourths', '3 of 4 equal parts'},
    {'Two halves', 'Four fourths', 'The whole thing', '2 of 2 equal parts', '4 of 4 equal parts'},
]
COINS = {'penny': 1, 'pennies': 1, 'cent': 1, 'cents': 1, 'nickel': 5, 'nickels': 5, 'dime': 10, 'dimes': 10, 'quarter': 25, 'quarters': 25, 'dollar': 100, 'dollars': 100}
LENGTHS = {name: size * Fraction(unit) for unit, names in {'2.54': {'inch': 1, 'inches': 1, 'foot': 12, 'feet': 12, 'yard': 36, 'yards': 36},
                                                          '1': {'centimeter': 1, 'centimeters': 1, 'meter': 100, 'meters': 100}}.items() for name, size in names.items()}
HAS = {   # what every one of a shape has
    'triangle': {'3 angles', '3 sides'}, 'quadrilateral': {'4 sides'}, 'trapezoid': {'4 sides', 'A pair of parallel sides'},
    'rectangle': {'4 sides', 'A pair of parallel sides', '4 right angles'}, 'rhombus': {'4 sides', 'A pair of parallel sides', '4 equal sides'},
    'square': {'4 sides', 'A pair of parallel sides', '4 right angles', '4 equal sides'},
}

TRUE_OF = {   # words in the prompt: every card in the bank that is true of each card on the left, not only the one in the key
    'always true': {
        'Even + even': {'Even'}, 'Even + odd': {'Odd'}, 'Any number × 0': {'Always 0', 'Ends in 0', 'Ends in 0 or 5', 'Even'}, 'Any number × 1': {'Stays the same'},
        'Any number × 5': {'Ends in 0 or 5'}, 'Any number × 10': {'Ends in 0', 'Ends in 0 or 5', 'Even'},
    },
    'best tool': {
        'How tall is a door?': {'Yardstick', 'Measuring tape'}, 'How heavy is a melon?': {'Scale'}, 'How warm is it outside?': {'Thermometer'}, 'How long is a crayon?': {'Ruler'},
    },
    'shape to its name': {   # a square is a rectangle too, so only "its best name" can ask for one of the two
        'square': {'Square', 'Rectangle'}, 'rectangle': {'Rectangle'}, 'circle': {'Circle'}, 'triangle': {'Triangle'}, 'hexagon': {'Hexagon'},
    },
    'shape is the slice': {
        'Cube, sliced level': {'Square', 'Rectangle'}, 'Long box, sliced lengthwise': {'Rectangle'}, 'Hexagon prism, sliced level': {'Hexagon'},
        'Cone, straight down through the tip': {'Triangle'}, 'Sphere, sliced anywhere': {'Circle'},
    },
    'What does 0 mean': {
        'Height': {'Right at sea level', 'The ground floor'}, 'Floors in a building': {'The ground floor'}, 'Points in a game': {'You haven’t scored'},
        'Temperature in Celsius': {'Water freezes'}, 'Football yards on a play': {'They ended where they started'}, 'Bank balance': {'No money, and you owe nothing'},
    },
    'word it asks about': {'How tall is it?': {'Height', 'Length'}, 'How heavy is it?': {'Weight'}, 'How much does it hold?': {'How full it can get'}},
}


def amount(text, units):
    found = re.fullmatch(r'(\d+) (\w+)((?: and \d+ \w+)*)', text)
    pairs = re.findall(r'(\d+) (\w+)', text) if found else []
    return sum(int(count) * units[unit] for count, unit in pairs) if pairs and all(unit in units for _, unit in pairs) else None


def goes_with(prompt, left, right):
    """Whether two cards belong together, or None when this test can't tell."""
    if left == right:
        return True
    true = next((true for words, true in TRUE_OF.items() if words in prompt), None)
    if true:
        shape = re.match(r'(?:Green|Orange|Yellow) (\w+)', left)
        return right in true[shape[1] if shape else left]
    if 'same family' in prompt:
        return sorted(numbers(left)) == sorted(numbers(right))
    if 'every one of them have' in prompt:
        return right in HAS[left.removeprefix('Every ').lower()]
    if 'mean the same' in prompt:
        groups = [group for group in SAME if left in group]
        return right in groups[0] if groups else None
    units = COINS if 'worth the same' in prompt else LENGTHS if 'the same length' in prompt else {}
    sizes = [amount(text, units) for text in (left, right)]
    return None if None in sizes else sizes[0] == sizes[1]


def test_a_match_has_only_one_way_to_be_right():
    """The cards on the right that are true of a card on the left leave one way to match them all: the key."""
    met, off = set(), []
    for q in of('match_pairs'):
        left, right = ({card['id']: card.get('text') or '' for card in q['setup'][side]} for side in ('left', 'right'))
        if 'shape to its name' in q['prompt']:
            left = {card['id']: card['pictureNote'] for card in q['setup']['left']}
        words = [text for text in right.values() if text]
        assert len(set(words)) == len(words), (q['id'], 'two cards on the right say the same')
        fits = {(a, b): goes_with(q['prompt'], left[a], right[b]) for a in left for b in right if left[a] and right[b]}
        if len(fits) < len(left) * len(right) or None in fits.values():
            continue
        met.add(q['prompt'])
        ways = [dict(zip(left, order)) for order in permutations(right, len(left)) if all(fits[pair] for pair in zip(left, order))]
        if ways != [q['right']]:
            off.append((q['id'], [[f'{left[a]} = {right[b]}' for a, b in way.items()] for way in ways]))
    assert off == [], off
    assert {'Match each fact to one from the same family.', 'What does every one of them have? Match each shape.', 'Match the ones that mean the same.',
            'Match the ones that are worth the same.', 'Match the ones that are the same length.'} <= met
    assert all(any(words in prompt for prompt in met) for words in TRUE_OF)


def test_no_unused_card_is_worth_the_same_as_the_right_one():
    """With 50 and 50 on two cards, or {1|2} and {2|4}, a child can't tell which one the question wants."""
    off = []
    for q in of('card_drop', 'number_sentence', 'table_fill', 'bar_model'):
        words = {card['id']: card.get('text') or '' for card in q['setup']['cards']}
        right = q['right'][0] if q['check'] == 'one of' else q['right']
        for place, used in enumerate(right):
            for other in words:
                alike = words[used] == words[other] or worth(words[used]) is not None and worth(words[used]) == worth(words[other])
                if other == used or not alike:
                    continue
                swapped = [used if card == other else card for card in right]
                swapped[place] = other
                if not accepted(q, swapped):
                    off.append((q['id'], q['prompt'], words[used], words[other]))
    assert off == []


def test_no_two_cards_tie_in_an_order():
    off = []
    for q in of('put_in_order'):
        if 'answers' in q['prompt'] or q['check'] == 'one of':
            continue
        sizes = [worth(card.get('text') or '') for card in q['setup']['cards']]
        known = [size for size in sizes if size is not None]
        if len(set(known)) != len(known):
            off.append(q['id'])
    assert off == []
