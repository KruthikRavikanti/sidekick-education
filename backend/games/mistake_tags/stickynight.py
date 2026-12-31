"""Sticky Note Night: counting the squares of a shape, halves too, and what 4 square feet means. The numbers come from the problem itself."""
import re

from backend.games.mistakes import rule
from backend.games.mistake_tags.liquidcats import rectangle

_LONG = r'(?:centimeters?|cm|meters?|m|inch(?:es)?|in\.?|feet|foot|ft|yards?|yd|units?)'


def _halves(w):
    """(whole squares, half squares) of one shape: '6 full squares and 4 half squares'. An even number of halves, else None."""
    kind = r'(?:unit |grid |more |other )?(?:squares?)?'
    whole = re.search(rf'\b(\d+) (?:full|whole|complete)(?: |\b){kind}', w.text)
    half = re.search(r'\b(\d+) half(?:[ -](?:unit |grid )?squares?|s\b)|\b(\d+) halves\b|\b(\d+) (?:squares?|triangles?) (?:that|which) are (?:each )?half', w.text)
    if not whole or not half or len(re.findall(r'(?<![\d/])\d+(?![\d/])', re.sub(r'^\s*\d+[.)]\s+', '', w.text))) != 2: return None
    a, b = int(whole[1]), int(next(x for x in half.groups() if x))
    return (a, b) if b and b % 2 == 0 and w.right in (None, a + b // 2) else None


def _covered(w):
    """How many unit squares cover the shape when the problem says so, or the area that is given: '12 squares that are each 1 foot by 1 foot', '4 square inches'. Else None."""
    text = re.sub(r'^\s*\d+[.)]\s+', '', w.text)
    if re.search(r'perimeter|around|how long is|side length|on (?:each|every) side of the (?:rug|mat|card)|rows|\bby (?!1\b)\d', text): return None
    found = re.search(r'\b(\d+) (?:one|1)[- ](?:centimeter|cm|inch|foot|meter|yard|unit) squares?', text) or re.search(r'\b(\d+) squares?,? (?:that|which|each|and each|of)\b.{0,24}\b(?:1|one)\b', text) or re.search(rf'\b(?:1|one) {_LONG} on (?:every|each) side\. (\d+) of (?:them|these)', text)
    if not found and re.search(r'how many\b.*(?:squares?|tiles?)', text) and re.search(rf'\b(?:1|one)[- ]{_LONG}', text): found = re.search(rf'(?<![\d.])(\d+) (?:square|sq\.?) {_LONG}', text)
    n = int(found[1]) if found else None
    return n if n and n > 2 and w.right in (None, n) else None


@rule('counts_only_the_edge')
def _(w):
    q = rectangle(w)
    if not q or min(q) < 3: return False
    edge = 2 * (q[0] + q[1]) - 4
    return edge != q[0] * q[1] and w.says(edge)


@rule('counts_halves_as_wholes')
def _(w): q = _halves(w); return bool(q) and w.says(q[0] + q[1])


@rule('area_in_plain_units')
def _(w):
    said = re.fullmatch(rf'(\d+) ?({_LONG})', w.words.strip().rstrip('.!'))
    if not said or not re.search(r'\barea\b|\bcovers?\b', w.text) or re.search(r'perimeter|around|how (?:long|wide|tall)', w.text): return False
    return bool(re.search(r'\bsquare\b|\bsq\b|²|\^2', w.answer.casefold())) and re.match(r'units?$', said[2]) is None and re.sub(r'\D', '', re.sub(r'\^2|²', '', w.answer)) == said[1]


@rule('square_units_as_a_big_square')
def _(w): n = _covered(w); return bool(n) and w.says(n * n)
