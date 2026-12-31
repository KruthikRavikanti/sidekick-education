"""Somersault House: the way around a shape, and a side that is missing. All numbers come from the problem itself."""
import re

from backend.games.mistakes import rule

_U = r'(?:[- ]?(?:units?|cm|centimeters?|mm|m|meters?|ft|feet|foot|in\.?|inch(?:es)?|yd|yards?|miles?|km|steps?|blocks?)\b\.?)?'
_N = rf'(?<![\d./])(\d+){_U}(?![\d/]|\.\d)'
_AROUND = r'perimeter|\baround\b|\bfenc\w+|\bborder\b|\bedging\b|\btrim\b|\bframe\b'


_CLAIM = re.compile(rf'(?:\bis|\bequals|=|\bsays) (?:it is )?(\d+){_U}\s*(?:around)?\s*[.?]?\s*(?:is (?:he|she|that) (?:right|correct)\??|true or false\??)?\s*$')


def _text(w):
    return re.sub(r'^\s*\d+[.)]\s+', '', w.text)


def sides(w):
    """All the sides of one rectangle, square or triangle whose perimeter is asked for, with every side known. Else None."""
    t = _text(w)
    claim = _CLAIM.search(t) if w.yes and re.match(r'(?:no|false)\b', w.answer.casefold()) else None   # true or false: the perimeter of a 7 by 4 rectangle is 11. "true"
    if claim: t = t[:claim.start(1)] + ' ? ' + t[claim.end(1):]
    if not re.search(_AROUND, t) or re.search(r'\barea\b|square (?:units?|cm|feet|inches|meters?|yards?)|twice|double|times as|longer than|shorter than|each side of the other|how many (?:rows|times|laps)|\blaps?\b|missing|unknown|perimeter (?:is|of) \d|\d+ \w+ around|no fence|costs?|\$', t):
        return None
    n = [int(x) for x in re.findall(r'(?<![\d./])\d+(?![\d/]|\.\d)', t)]
    if re.search(r'\d\.\d|\d/\d', t):
        return None
    if 'triangle' in t and len(n) == 3 and not re.search(r'equilateral|rectangle|square', t):
        found = n
    elif 'square' in t and 'rectang' not in t and len(n) == 1:
        found = n * 4
    elif len(n) == 2 and not re.search(r'triangle|pentagon|hexagon|octagon|l-shape|l shape|trapezoid|\bsquares?\b|equal sides|same length', t) and re.search(rf'{_N}(?: long| wide| tall| high)?(?: by | ?[x×] ?| and | ?, ?)', t):
        found = [n[0], n[1], n[0], n[1]]
    else:
        return None
    if claim: return found if int(claim[1]) != sum(found) else None
    return found if w.right is None or w.right == sum(found) else None


def _says(w, *values):
    """The child wrote one of these, or said yes to one of them."""
    claim = _CLAIM.search(_text(w)) if w.yes and re.match(r'(?:no|false)\b', w.answer.casefold()) else None
    return int(claim[1]) in values if claim else w.says(*values)


def missing(w):
    """(the whole way around, the known sides, which shape) when one side is asked for: 'rect' with one known side, 'square' with none, 'tri' with two. Else None."""
    t = _text(w)
    if re.search(r'\barea\b|square (?:units?|cm|feet|inches|meters?)|twice|double|times as|longer than|shorter than|more than|less than|\d\.\d|\d/\d|pentagon|hexagon|trapezoid', t):
        return None
    around = re.search(rf'perimeter(?: of (?:a|an|the|this) \w+)?(?: is| of| =|:)? {_N}', t) or re.search(rf'{_N} (?:all the way |in all |total )?around\b', t) or re.search(rf'\b(?:uses?|used|has|with|needs?) {_N} of (?:fenc\w+|rope|ribbon|trim|string|tape|border)[^.?]*\b(?:around|fence|for (?:a|the|his|her))\b', t) or re.search(rf'\b(?:distance|way|length|trip) (?:all the way )?around (?:the|a|an|his|her)\b[^.?!\d]*\bis {_N}', t)
    if not around:
        return None
    whole, rest = int(around[1]), t[:around.start(1)] + ' ' + t[around.end(1):]
    known = [int(x) for x in re.findall(r'(?<![\d./])\d+(?![\d/]|\.\d)', rest)]
    if 'triangle' in t and 'rectang' not in t and len(known) == 2:
        found, answer = (whole, known, 'tri'), whole - sum(known)
    elif re.search(r'\bsquare\b', t) and 'rectang' not in t and not known:
        found, answer = (whole, [], 'square'), whole / 4
    elif 'triangle' not in t and (len(known) == 1 or len(known) == 2 and known[0] == known[1]):
        found, answer = (whole, known[:1], 'rect'), whole / 2 - known[0]
    else:
        return None
    return found if answer > 0 and (w.right is None or w.right == answer) else None


@rule('finds_the_area')
def _(w):
    s = sides(w)
    return bool(s) and len(s) == 4 and s[0] * s[1] not in (sum(s), s[0] + s[1]) and _says(w, s[0] * s[1])


@rule('adds_only_two_sides')
def _(w):
    s = sides(w)
    if not s:
        return False
    if len(s) == 3:
        return _says(w, s[0] + s[1], s[1] + s[2], s[0] + s[2])
    return s[0] * s[1] != s[0] + s[1] and _says(w, s[0] + s[1])


@rule('takes_away_one_side')
def _(w):
    q = missing(w)
    if not q:
        return False
    whole, known, shape = q
    if shape == 'tri':
        return known[0] != known[1] and w.says(whole - known[0], whole - known[1]) or known[0] == known[1] and w.says(whole - known[0])
    if shape == 'square':
        return w.says(whole / 2) if whole % 2 == 0 else False
    return w.says(whole - known[0], whole - 2 * known[0])


@rule('divides_as_if_area')
def _(w):
    q = missing(w)
    if not q or q[2] == 'tri':
        return False
    whole, known, shape = q
    if shape == 'square':
        root = round(whole ** 0.5)
        return root * root == whole and w.says(root)
    # whole / 2 is also "forgets to take the side away", and whole / 4 is also "all four sides are the same"
    side = known[0]
    return side not in (1, 2, 4) and whole % side == 0 and whole // side not in (side, whole - side, whole - 2 * side) and w.says(whole // side)
