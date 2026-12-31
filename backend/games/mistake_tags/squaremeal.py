"""Square Meal: why a squared + b squared = c squared (8.G.B.6). Widths of squares do not add up, areas do. And the longest side stands alone in the test, wherever it is written."""
import re
from fractions import Fraction
from itertools import combinations
from math import isqrt

from backend.games.mistakes import rule

_N = r'\d+(?:\.\d+)?'
_SQ = r'(?:\^ ?2|\u00b2| squared)'


def _root(v):
    """The exact square root of a number, or None."""
    a, b = isqrt(v.numerator), isqrt(v.denominator)
    return Fraction(a, b) if a * a == v.numerator and b * b == v.denominator else None


def _nums(text): return [Fraction(x) for x in re.findall(rf'(?<![\d.^/]){_N}(?![\d/])', re.sub(r'(?<=\d),(?=\d{3}(?!\d))', '', text))]


def _plain(text): return re.sub(r'\ba' + _SQ + r' ?\+ ?b' + _SQ + r' ?= ?c' + _SQ, ' ', re.sub(_SQ, '', text))


@rule('pythagoras_memorized_no_meaning')
def _(w):
    """`Does a^2 + b^2 = c^2 work for every triangle?` yes."""
    if not re.search(r'pythag|a' + _SQ + r' ?\+ ?b' + _SQ, w.text) or not re.search(r'\b(?:every|any|all|each)(?: kinds? of| types? of)? triangles?\b', w.text): return False
    if re.search(r'\bnot\b|n\'t\b|\bonly\b|\bwhy\b|\bexcept\b|\bright(?:-angled)? triangle', w.text) or re.search(r'\bright\b|\bonly\b|90', w.words): return False
    return w.yes or bool(re.match(r'(?:every|any|all)(?: triangles?)?\b', w.words))


@rule('adds_the_widths_not_the_squares')
def _(w):
    """Squares of 3 and 4 make a square of 7, so 49 (or, going back, 13 and 5 leave 8, so 64)."""
    bare = re.search(rf'({_N}){_SQ} ?\+ ?({_N}){_SQ} ?= ?[?_]', w.text)
    if bare: a, b = Fraction(bare[1]), Fraction(bare[2]); return w.right == a * a + b * b and w.k == (a + b) ** 2
    row = re.search(rf'side (?:length )?(?:of )?({_N})\b[^.?]*\bside (?:length )?(?:of )?({_N})\b[^.?]*\bsame area\b[^.?]*\bside (?:length )?(?:of )?({_N})\b', w.text)   # true or false: squares with side 5 and side 12 cover the same area as one with side 17
    if row and w.text.count('square') >= 3: return w.yes and bool(re.match(r'(?:false|no)\b', w.answer.casefold())) and Fraction(row[1]) + Fraction(row[2]) == Fraction(row[3])
    key = [w.right] if w.right is not None else _nums(re.sub('(?:square|sq) .*', '', w.answer.casefold()))
    if len(key) != 1 or w.k is None or not re.search(r'\bright\b|pythag|hypotenuse|\blegs?\b', w.text) or 'perimeter' in w.text: return False
    right, sides = Fraction(key[0]), set()
    if re.search(r'\bareas?\b', w.text):
        for n in _nums(_plain(w.text)): sides |= {n} | ({_root(n)} - {None})
    else: sides = set(_nums(_plain(w.text)))
    asked_area = bool(re.search(r'(?:what|find|how (?:big|large)|give)[^.?]*\bareas?\b|\bareas? (?:is|of the (?:third|big|large|largest|biggest|other|missing)[^.?]*)\?', w.text) or re.search(r'\bc' + _SQ + r' ?(?:=|is) ?[?_]', w.text))
    asked_side = not asked_area and bool(re.search(r'how (?:long|wide)|\blength\b|\bside\b|hypotenuse|missing leg', w.text))
    made = set()
    for a, b in combinations(sorted(sides), 2):
        if asked_area and a * a + b * b == right: made.add((a + b) ** 2)
        if asked_area and b * b - a * a == right: made.add((b - a) ** 2)
        if asked_side and a * a + b * b == right * right: made.add(a + b)
        if asked_side and b * b - a * a == right * right: made.add(b - a)
    return len(made) == 1 and made != {right} and w.k in made


def _three(w):
    """The three sides of the one triangle in the problem, in the order they are written, when a right triangle is asked about."""
    text = _plain(w.text)
    if not re.search(r'\bright(?:-angled)?\b|square corner|90', text) or not re.search(r'triang|\bsides\b|\bcorner\b', text): return None
    text = re.sub(r'90 ?(?:\u00b0|degrees?|-degree)', ' ', text)
    got = _nums(text)
    if len(got) != 3 or min(got) <= 0: return None
    low = sorted(got)
    return got if low[0] + low[1] > low[2] else None


def _is_right(q): a, b, c = sorted(q); return a * a + b * b == c * c


@rule('converse_on_non_right')
def _(w):
    """`Sides 4, 5, 6: right triangle?` yes. Near misses such as 8, 9, 12 stay silent: that yes can also be a slip in the squares."""
    q = _three(w)
    if not q or _is_right(q) or w.no or not w.yes or re.search(rf'{_SQ}|\d{{2,}}|[+=]', w.words) or re.search(r'\bnot a right\b|isn\'t', w.text + w.words): return False
    a, b, c = sorted(q)
    return abs(a * a + b * b - c * c) * 50 > c * c


@rule('tests_the_sides_in_the_order_given')
def _(w):
    """`Sides 13, 5, 12: right triangle?` No, 13 squared + 5 squared is not 12 squared. The child's own numbers must show it: a bare no can come from anything."""
    alone = re.search(r'which (?:number|side|one) is c\b', w.text); three = _nums(_plain(w.text))
    if alone: return len(three) == 3 and w.right == max(three) != three[2] and w.k == three[2]
    wrote, key = (re.fullmatch(rf'({_N}){_SQ} ?\+ ?({_N}){_SQ} ?= ?({_N}){_SQ}', re.sub(r'(?<=\d) ?(?:cm|in|ft|m|inches|feet)\b', '', text.strip(' .'))) for text in (w.words, w.answer.casefold()))
    if wrote and key and re.search(r'triang|\bsides\b', w.text):   # `Write the equation you test.`
        given, mine, real = _nums(_plain(w.text)), [Fraction(x) for x in wrote.groups()], [Fraction(x) for x in key.groups()]
        return len(given) == 3 and sorted(given) == sorted(real) and max(real) == real[2] and max(mine) != mine[2] and mine in (given, [given[1], given[0], given[2]])
    q = _three(w)
    if not q or not _is_right(q) or max(q) == q[2] or w.yes and not w.no: return False
    if not (w.no or re.search(r'not|\u2260|!=|<|>', w.words)): return False
    a, b, c = q
    said = w.words.replace(',', '')
    shown = [Fraction(x) for x in re.findall(_N, re.sub(_SQ, '', said))]
    if re.search(_SQ, said): return shown[:3] in ([a, b, c], [b, a, c]) or a * a + b * b in shown
    return a * a + b * b in shown or [a * a, b * b] == shown[:2]
