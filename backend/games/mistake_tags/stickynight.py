"""Sticky Note Night: counting the squares of a shape, halves too, and what 4 square feet means. The numbers come from the problem itself."""
import re

from backend.games.mistakes import rule
from backend.games.mistake_tags.liquidcats import rectangle

_LONG = r'(?:centimeters?|cm|meters?|m|inch(?:es)?|in\.?|feet|foot|ft|yards?|yd|units?)'


def _agrees(w):
    """The child said yes, and the answer is no."""
    return w.yes and bool(re.match(r'(?:no|false|not)\b', w.answer.casefold()))


def _halves(w):
    """(whole squares, half squares) of one shape: '6 full squares and 4 half squares'. An even number of halves, else None."""
    kind = r'(?:unit |grid |more |other )?(?:squares?)?'
    whole = re.search(rf'\b(\d+) (?:full|whole|complete)(?: |\b){kind}', w.text)
    half = re.search(r'\b(\d+) half(?:[ -](?:unit |grid )?squares?|s\b)|\b(\d+) halves\b|\b(\d+) (?:squares?|triangles?) (?:that|which) are (?:each )?half', w.text)
    claim = re.search(r'\b(?:is|says|equals|of) (?:it is )?(\d+)(?: square \w+| squares| units?)?\.? (?:is (?:he|she|that) right|true or false)', w.text) if _agrees(w) else None   # 10 whole and 4 half squares. Nina says 14. Is she right? yes
    if claim and whole and half and re.sub(r'\D', '', claim[1]): text = w.text[:claim.start(1)] + w.text[claim.end(1):]
    else: claim, text = None, w.text
    if not whole or not half or len(re.findall(r'(?<![\d/])\d+(?![\d/])', re.sub(r'^\s*\d+[.)]\s+', '', text))) != 2: return None
    a, b = int(whole[1]), int(next(x for x in half.groups() if x))
    if claim: return (a, b) if b and b % 2 == 0 and int(claim[1]) == a + b else None
    return (a, b) if b and b % 2 == 0 and w.right in (None, a + b // 2) else None


def _covered(w):
    """How many unit squares cover the shape when the problem says so, or the area that is given: '12 squares that are each 1 foot by 1 foot', '4 square inches'. Else None."""
    text = re.sub(r'^\s*\d+[.)]\s+', '', w.text)
    if re.search(r'perimeter|around|how long is|side length|on (?:each|every) side of the (?:rug|mat|card)|rows|\bby (?!1\b)\d', text): return None
    found = re.search(r'\b(\d+) (?:one|1)[- ](?:centimeter|cm|inch|foot|meter|yard|unit) squares?', text) or re.search(r'\b(\d+) squares?,? (?:that|which|each|and each|of)\b.{0,24}\b(?:1|one)\b', text) or re.search(rf'\b(?:1|one) {_LONG} on (?:every|each) side\. (\d+) of (?:them|these)', text)
    if not found and re.search(r'how many\b.*(?:squares?|tiles?)', text) and re.search(rf'\b(?:1|one)[- ]{_LONG}|\bunit squares?\b', text): found = re.search(rf'(?<![\d.])(\d+) (?:square|sq\.?) {_LONG}', text)
    n = int(found[1]) if found else None
    return n if n and n > 2 and w.right in (None, n) else None


@rule('counts_only_the_edge')
def _(w):
    q = rectangle(w)
    if not q or min(q) < 3: return False
    edge = 2 * (q[0] + q[1]) - 4
    return edge != q[0] * q[1] and w.says(edge)


@rule('counts_halves_as_wholes')
def _(w):
    if _agrees(w) and re.search(r'\b(?:2|two) half squares? (?:count as|are|make|is|equal) (?:2|two)\b', w.text): return True
    q = _halves(w); return bool(q) and (_agrees(w) or w.says(q[0] + q[1]))


@rule('area_in_plain_units')
def _(w):
    said = re.fullmatch(rf'(\d+) ?({_LONG})', w.words.strip().rstrip('.!'))
    if not said or not re.search(r'\barea\b|\bcovers?\b', w.text) or re.search(r'perimeter|around|how (?:long|wide|tall)', w.text): return False
    return bool(re.search(r'\bsquare\b|\bsq\b|²|\^2', w.answer.casefold())) and re.match(r'units?$', said[2]) is None and re.sub(r'\D', '', re.sub(r'\^2|²', '', w.answer)) == said[1]


@rule('square_units_as_a_big_square')
def _(w):
    text = w.text.replace('-', ' ')
    area, side = re.findall(rf'\b(\d+) (?:square|sq\.?) {_LONG}', text), re.search(rf'\bsquare\b.*?\b(\d+) {_LONG} (?:long |wide )?(?:on|for|at) (?:each|every|all)|\b(\d+) {_LONG} by \2 {_LONG}', text)
    if len(area) == 1 and side and _agrees(w): return area[0] == (side[1] or side[2]) != '1'      # "a square 3 feet long on every side is 3 square feet": yes
    if len(area) == 1 and re.search(r'\bsquare (?!cent|cm|met|m\b|in|f|y|un)\w+', text) and re.search(r'how long is (?:each|every|one|a) side|side length|how long are the sides', text):
        return w.right is not None and w.right * w.right == int(area[0]) != w.right and w.says(int(area[0]))      # a square rug of 9 square feet: each side is 9 feet
    n = _covered(w); return bool(n) and w.says(n * n)
