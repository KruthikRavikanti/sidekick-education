"""Rules for Sunburnt Sharks (6.G.A.1): the area of right triangles, trapezoids and parallelograms. Each works from the sizes in the problem."""
import re
from math import gcd

from backend.games.mistakes import F, rule

_N = r'\d+(?:\.\d+)?|\d+/\d+'
_UNIT = r'\s*-?(?:square )?(?:cm|centimeters?|mm|m|meters?|in|inch(?:es)?|ft|feet|foot|yards?|units?|squares?)?\b'


def _numbers(w): return [F(n) for n in re.findall(rf'(?<![\w.])({_N})(?![\d/])', w.text)]


def _after(w, *names):
    """The number that belongs to one of these words: height 4, height of the trapezoid is 4 cm, 4 cm high."""
    for name in names:
        after = None if name in ('high', 'tall') else re.search(rf'\b(?:{name})\b[^\d.,;:?!=]{{0,32}}[=:]?\s*({_N})', w.text)
        hit = after or re.search(rf'({_N}){_UNIT}\s+(?:{name})\b', w.text)
        if hit: return F(hit[1])
    return None


def _legs(w):
    """The two legs of a right triangle, or None."""
    if 'right triangle' not in w.text and 'right-angled triangle' not in w.text: return None
    if re.search(r'\bhypotenuse|\bperimeter|\brectang|\btrapezoid|\bparallelogram', w.text) or not re.search(r'\barea\b|\bsquare', w.text): return None
    found = _numbers(w)
    return found if len(found) == 2 and (w.right is None or w.right == found[0] * found[1] / 2) else None


@rule('forgets_to_take_half')
def _(w):
    cut = re.search(rf'(?<![\d.])({_N}){_UNIT} by ({_N})', w.text) if re.search(r'corner to corner|\bdiagonal', w.text) and re.search(r'\brectang', w.text) and 'triangle' in w.text else None
    if cut: a, b = F(cut[1]), F(cut[2]); return w.right in (None, a * b / 2) and w.says(a * b)   # a rectangle cut in two
    legs = _legs(w); return bool(legs) and w.says(legs[0] * legs[1])


@rule('counts_only_whole_squares')
def _(w):
    told = re.search(r'\b(\d+) (?:whole|full|complete) squares', w.text)   # the problem says how many are whole
    key = re.match(r'\s*(\d+(?:\.\d+)?)', w.answer)
    if told and 'triangle' in w.text: return bool(key) and F(key[1]) > int(told[1]) and w.says(F(told[1]))
    legs = _legs(w)
    if not legs or any(n.denominator != 1 for n in legs): return False
    a, b = (int(n) for n in legs)
    # the slanted side of an a by b triangle runs through a + b - gcd(a, b) squares
    whole = (a * b - (a + b - gcd(a, b))) // 2
    return whole > 0 and whole not in (a, b, a + b) and w.says(F(str(whole)))


def _sides(w):
    """(the two parallel sides, the height) of a trapezoid."""
    if not re.search(r'\btrapezoid|\btrapezium', w.text): return None
    high = _after(w, 'height', 'high', 'tall', 'altitude')
    pair = re.search(rf'\b(?:parallel sides|bases)\b[^\d.?!]*({_N}){_UNIT}\s*(?:and|,|by)\s*({_N})', w.text) or re.search(rf'({_N}){_UNIT}\s*and\s*({_N}){_UNIT}\s+(?:parallel sides|bases)\b', w.text)
    if not pair:   # the top is 3 ft wide, the bottom is 7 ft wide
        top, bottom = (re.search(rf'\b{name}\b(?: (?:side|edge|base))?(?: is| measures|:)? ({_N}){_UNIT}', w.text) for name in ('top', 'bottom')); pair = top and bottom and (None, top[1], bottom[1])
    if high is None or not pair: return None
    a, b = F(pair[1]), F(pair[2])
    return (a, b, high) if a != b and (w.right is None or w.right == (a + b) / 2 * high) else None


@rule('slanted_shape_as_its_box')
def _(w): found = _sides(w); return bool(found) and w.says(max(found[0], found[1]) * found[2])


@rule('uses_the_slanted_side')
def _(w):
    """Base times slanted side for a parallelogram, or the slanted side for the height of a trapezoid."""
    slant = _after(w, 'slant(?:ed|ing)? (?:sides?|edges?|heights?)', 'sides?', 'other sides?')
    if slant is None: return False
    if 'parallelogram' in w.text:
        base, high = _after(w, 'base', 'bottom'), _after(w, 'height', 'high', 'tall', 'altitude')
        return base is not None and high is not None and slant != high and (w.right is None or w.right == base * high) and w.says(base * slant)
    found, slant = _sides(w), _after(w, 'slant(?:ed|ing)? (?:sides?|edges?)')
    return bool(found) and slant is not None and slant != found[2] and w.says((found[0] + found[1]) / 2 * slant)
