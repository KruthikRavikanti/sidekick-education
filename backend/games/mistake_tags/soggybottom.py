"""Camp Soggy Bottom: nets of prisms and pyramids, and surface area (6.G.A.4)."""
import re
from fractions import Fraction

from backend.games.mistakes import rule

_BASE = {'triang': 3, 'square': 4, 'rectang': 4, 'pentagon': 5, 'hexagon': 6, 'octagon': 8}
_WORD = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8}
_OPEN = r'\bopen\b|\blid\b|without|no (?:top|bottom|lid)|\bonly\b|\bopposite\b'


@rule('net_that_cannot_fold')
def _(w):
    if not re.search(r'\bcube\b', w.text) or not re.search(r'\b(?:6|six) (?:\w+ )?squares\b', w.text) or not re.search(r'\bnet\b|\bfold', w.text) or re.search(r'\bnot\b|n\'t\b', w.text): return False
    if not re.match(r'(?:no|false)\b', w.answer.casefold()): return False
    return w.yes


def _shape(text):
    """The one solid a problem is about: ('prism' or 'pyramid' or 'box', how many sides its base has)."""
    if re.search(r'cylinder|cone\b|sphere|tetrahedron', text): return None
    found = {(kind, _BASE[base]) for base, kind in re.findall(r'\b(triang|square|rectang|pentagon|hexagon|octagon)\w*[- ](?:based )?(prism|pyramid)', text)}
    if re.search(r'\bcubes?\b|\bboxe?s?\b|\bcuboid\b', text) or ('prism', 4) in found: found = {f for f in found if f != ('prism', 4)} | {('box', 4)}
    return next(iter(found)) if len(found) == 1 else None


def _count(text, word):
    found = re.findall(rf'\b(\d+|{"|".join(_WORD)}|a) (?:\w+ )?{word}', text)
    return (1 if found[0] == 'a' else _WORD.get(found[0]) or int(found[0])) if len(found) == 1 else None


@rule('net_without_the_hidden_side')
def _(w):
    solid = _shape(w.text)
    if not solid or not re.search(r'\bnet\b|\bfaces?\b', w.text) or re.search(_OPEN + r'|\bedges?\b|vert|corner|area', w.text): return False
    kind, n = solid
    ends = re.search(r'how many (triangles?|squares?|pentagons?|hexagons?|octagons?)\b', w.text); word = ends[1].rstrip('s') if ends else ''
    if word and kind == 'prism' and n == {'triangle': 3, 'pentagon': 5, 'hexagon': 6, 'octagon': 8}.get(word) and w.right == 2: return w.says(Fraction(1))      # one end is not in the picture
    if word and kind == 'pyramid' and n == {'square': 4, 'pentagon': 5, 'hexagon': 6, 'octagon': 8}.get(word) and w.right == 1: return w.says(Fraction(0))
    if kind == 'box' and re.search(r'\b(?:5|five) (?:rectangles|squares|faces|pieces)\b', w.text) and re.search(r'\bclosed\b', w.text) and re.search(r'\bfold|\bcan\b', w.text): return w.yes and re.match(r'(?:no|false)\b', w.answer.casefold()) is not None
    if re.search(r'\bhow many\b', w.text) and re.search(r'how many (?:\w+ )?(?:faces|sides|pieces|panels|squares|shapes|polygons)\b', w.text):
        if kind == 'box' and not re.search('rectangles', w.text): return w.says(Fraction(5)) and w.right in (None, 6)
        # a prism with one face too few has as many as the pyramid on the same base, so a bare number can not tell which
        return kind == 'pyramid' and n > 3 and w.says(Fraction(n)) and w.right in (None, n + 1)
    if kind == 'box' or not re.search(r'\bshapes?\b|describe|\bdraw|\bpieces\b|made of', w.text): return False
    if kind == 'pyramid': return _count(w.words, 'triangle') == n and not re.search(r'base|bottom|square|rectang|pentagon|hexagon|octagon|floor|\band\b', w.words)
    base = {3: 'triangle', 5: 'pentagon', 6: 'hexagon', 8: 'octagon'}[n]
    return _count(w.words, base) == 1 and _count(w.words, 'rectangle') == n


def _sizes(w):
    """The three lengths of the one box in the problem, or None."""
    if not re.search(r'surface area|wrapping paper|\bcover|\bpaint|\bmaterial|\bcardboard', w.text) or re.search(_OPEN + r'|triang|pyramid|cylinder|volume|\d/\d', w.text): return None
    got = [Fraction(x) for x in re.findall(r'(?<![\d.])\d+(?:\.\d+)?', w.text)]
    if re.search(r'\bcube\b', w.text): return got * 3 if len(got) == 1 else None
    if len(got) == 3 and w.right == 2 * sum(got): return None   # the three numbers are faces already
    return got if len(got) == 3 and re.search(r'\bbox\b|prism|cuboid|\bcrate\b|\bpackage\b|\bcarton\b', w.text) else None


def _three_ways(w):
    """(what fits in, the three faces in a picture, all six faces). None when two of them are the same number."""
    pairs = re.findall(r'(?<![\d.])(\d+(?:\.\d+)?) (?:by|×|x) (\d+(?:\.\d+)?)(?![\d.])', w.text)
    if len(pairs) == 3 and re.search(r'two of each|pairs|\b2 of each', w.text) and re.search(r'\barea\b|\bcover', w.text):   # faces 9 by 6, 9 by 5 and 6 by 5, two of each
        faces = [Fraction(a) * Fraction(b) for a, b in pairs]; sides = sorted({Fraction(x) for p in pairs for x in p}); half = sum(faces); fits = sides[0] * sides[1] * sides[2] if len(sides) == 3 else -1
        return (fits, half) if fits not in (half, 2 * half) else None
    q = _sizes(w)
    if not q: return None
    fits, half = q[0] * q[1] * q[2], q[0] * q[1] + q[0] * q[2] + q[1] * q[2]
    return (fits, half) if len({fits, half, 2 * half}) == 3 else None


@rule('finds_volume_instead')
def _(w): q = _three_ways(w); return bool(q) and w.k == q[0]


@rule('only_the_sides_in_the_picture')
def _(w):
    q = _three_ways(w)
    if q: return w.k == q[1]
    got = [Fraction(x) for x in re.findall(r'(?<![\d.])\d+(?:\.\d+)?', w.text)]   # three sizes of face in a closed box: 24, 18 and 12
    return len(got) == 3 and bool(re.search(r'\bfaces?\b', w.text) and re.search(r'\bbox\b|\bprism\b', w.text) and re.search(r'surface area|total area|\bcover', w.text)) and not re.search(_OPEN, w.text) and w.right == 2 * sum(got) and w.k == sum(got)
