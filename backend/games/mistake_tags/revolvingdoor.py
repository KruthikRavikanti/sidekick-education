"""The mistakes of Revolving Door: angle pairs on a straight line, in a right angle or across an X, with numbers or with x."""
import re
from fractions import Fraction

from backend.games.mistakes import rule

_LINE = r'supplement|straight (?:line|angle)|linear pair|(?:add(?:s)? (?:up )?to|sum (?:of|is)|total(?:s)?|make|have a sum of) 180'
_FLAT = r'(?:same|one|a|flat|the) (?:straight|flat|level) (?:floor|ground|road|street|wall|table|board|path)|(?:other side|both sides) of'   # a ramp on the floor
_CORNER = r'complement|right angle|square corner|(?:add(?:s)? (?:up )?to|sum (?:of|is)|total(?:s)?|make|have a sum of) 90'
_ACROSS = r'vertical(?:ly)?\b|straight across|opposite angles?|across from'
_CROSSING = r'(?:lines?|streets?|roads?) (?:cross|intersect|meet)|intersecting (?:lines|streets|roads)'


def _kind(w):
    """'line' (together 180), 'corner' (together 90) or 'across' (equal). None when the problem does not say, or says two things."""
    if 'triangle' in w.text:
        return None
    found = {name for name, words in (('line', _LINE), ('corner', _CORNER), ('across', _ACROSS)) if re.search(words, w.text)}
    if not found and re.search(r'straight', w.text) and re.search(_FLAT, w.text) and re.search(r'other side|next to|beside', w.text):
        found = {'line'}
    if not found and re.search(_CROSSING, w.text) and re.search(r'next to|beside|adjacent|neighbou?r', w.text):
        found = {'line'}
    return found.pop() if len(found) == 1 else None


def _whole(kind):
    return {'line': 180, 'corner': 90}.get(kind)


def _known(w):
    """The one angle the problem gives as a number. None with letters, or with more or fewer than one number."""
    clean = re.sub(r'\bangles? \d(?:,? (?:and|&) (?:angle )?\d)?(?!\d)(?!\s*(?:°|degrees))', ' ', re.sub(r'\b([a-z]) ?= ?(?:\?|_+)', ' ', w.text))   # angle 1 and angle 2 are names
    clean = re.sub(r'\b[a-z] ?= ?(?=\d+ ?°)', ' ', clean)
    text = re.sub(r'(?:to|of|is|total|totals|make) (?:90|180)\b\s*(?:°|degrees?)?', ' ', clean) if re.search(r'(?:add|sum|total)', w.text) else clean
    if re.search(r'\d\s*[a-z]\b|\b[b-hj-z]\s*[+=-]|\bfind [b-z]\b', text):
        return None
    found = re.findall(r'(?<![\d.])(\d+(?:\.\d+)?)(?![\d.]*\d)', text)
    return Fraction(found[0]) if len(found) == 1 else None


@rule('supplementary_complementary_swap')
def _(w):
    whole, known = _whole(_kind(w)), _known(w)
    if not whole or known is None or known >= whole:
        return False
    other = (90 if whole == 180 else 180) - known
    return other != 0 and other != known and w.says(abs(other))


@rule('next_door_is_equal')
def _(w):
    whole, known = _whole(_kind(w)), _known(w)
    if not re.search(r'line|straight|side by side|next to|beside|adjacent|neighbou?r|share|linear pair|corner|right angle|form|make|cross|intersect', w.text): return False   # only "supplementary": the number may just be copied
    return bool(whole) and known is not None and known * 2 != whole and w.says(known)


@rule('forgets_what_is_given')
def _(w):
    if 'triangle' not in w.text and re.search(_LINE, w.text):   # a straight line with something on it already
        spot, plus = [int(n) for n in re.findall(r'(\d+) ?(?:°|degrees)', w.text) if int(n) not in (90, 180)], re.search(r'\([a-z] ?\+ ?(\d+)\) ?°?', w.text)
        if plus and len(spot) == 1 and w.right == 180 - spot[0] - int(plus[1]): return w.says(180 - spot[0])
        return len(spot) == 1 and bool(re.search(r'right angle|\b90\b', w.text)) and w.right == 90 - spot[0] and w.says(180 - spot[0])
    if 'triangle' not in w.text:
        return False
    found = [int(n) for n in re.findall(r'(\d+)\s*(?:°|degrees?)', w.text) if int(n) != 90]
    if len(found) != 1 or re.search(r'\d\s*[a-z]\b(?<!\d°)', re.sub(r'\d+\s*degrees?', '', w.text)):
        return False
    given = found[0]
    if re.search(r'right triangle|right angle|\b90\b', w.text):
        return given < 90 and w.says(180 - given)
    if re.search(r'isosceles|(?:two|2) (?:equal|matching) (?:angles|sides)|other two angles are (?:equal|the same)', w.text):
        each = re.search(r'\beach\b|base angles?|one of the (?:equal|matching|two)', w.text) and not re.search(r'(?:each|a|one|the) base angle (?:is|measures)|base angles? (?:is|are|measures?) \d|each (?:is|measures?) \d', w.text)
        return bool(each) and w.says(180 - given)
    return False


_SIDE = r'\(?\s*(?:(\d*)\s*([a-z])\s*°?\s*(?:([+-])\s*(\d+))?|(\d+))\s*\)?\s*(?:°|degrees?)?'


def _pair(w):
    """`3x and 75 degrees` gives ((3, 0), (0, 75)) and `2x and x + 30` gives ((2, 0), (1, 30)), with how they are written."""
    for m in re.finditer(rf'(?<![a-z\d]){_SIDE}\s*(?:,\s*)?(?:and|&)\s*(?:the other (?:is|measures)\s*)?{_SIDE}(?![a-z\d])', w.text):
        sides, texts = [], []
        for a, letter, sign, b, plain in (m.groups()[:5], m.groups()[5:]):
            sides.append((0, int(plain)) if plain else (int(a or 1), int(b or 0) * (-1 if sign == '-' else 1)))
            texts.append(plain or f"{a}{letter}{sign or ''}{b or ''}")
        letters = {x for x in (m[2], m[7]) if x}
        if len(letters) == 1:
            return sides[0], sides[1], texts
    return None


@rule('equal_and_together_swapped')
def _(w):
    kind, pair = _kind(w), _pair(w)
    if not kind or not pair:
        return False
    (a, b), (c, d), (one, two) = pair
    said = re.sub(r'[\s°()]|degrees?', '', w.words)
    if kind == 'across':
        return said in (f'{one}+{two}=180', f'{two}+{one}=180') or w.says(Fraction(180 - b - d, a + c))
    if said in (f'{one}={two}', f'{two}={one}'):
        return True
    return a != c and Fraction(d - b, a - c) > 0 and w.says(Fraction(d - b, a - c))
