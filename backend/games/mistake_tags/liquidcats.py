"""Cats Are Liquid: the squares inside a rectangle, and an L with a corner that is not there. All numbers come from the problem itself."""
import re

from backend.games.mistakes import rule

_U = r'(?: ?(?:units?|squares?|cm|centimeters?|mm|m|meters?|ft|feet|foot|in\.?|inch(?:es)?|yd|yards?|miles?|km|tiles?))?'
_BY = rf'(?<![\d./])(\d+){_U}(?: long| wide| tall| high)?(?: by | ?[x×] ?)(\d+)(?![\d/]|\.\d)'


def pairs(w):
    """Every `4 by 6`, `4 units by 6 units` or `4 × 6` of the problem as whole numbers."""
    return [(int(a), int(b)) for a, b in re.findall(_BY, re.sub(r'^\s*\d+[.)]\s+', '', w.text))]


_CLAIM = r'\barea (?:is|of) (?:\d+ ?[x×] ?\d+ ?= ?)?(\d+)\b'


def claimed(w):
    """The area that a "true or false?" says and the child believes, although the key says it is not so. Else None."""
    found = re.findall(_CLAIM, w.text)
    return int(found[0]) if len(found) == 1 and w.yes and re.search(r'^(?:no|false)\b', w.answer.casefold()) and re.search(r'true or false|\bright\?|\bcorrect\?|\bagree\b', w.text) else None


def rectangle(w):
    """(side, side) when the problem asks for the area of one rectangle with two whole sides. Else None."""
    if not re.search(r'\barea\b|square (?:units?|cm|centimeters?|feet|inches|meters?|yards?)|how many (?:unit )?(?:squares|tiles)|\btile it\b', w.text) or re.search(r'perimeter|around|fence|border|l-shape|l shape|cut out|missing|\bno\b|not cover', w.text):
        return None
    found = pairs(w)
    if not found:
        text, size = re.sub(r'^\s*\d+[.)]\s+', '', w.text), rf'(\d+){_U}'
        said = [(m[0] or m[2]) + (m[1] or m[3]) for m in re.findall(rf'\b(length|width|height|long side|short side)s?(?: is| of| =|:)? {size}|(?<![\d.])(\d+){_U} (long|wide|tall|high)\b', text)]
        sides = re.search(rf'\bsides (?:of |are )?(\d+){_U} and (\d+)(?![\d/]|\.\d)', text)
        if sides: return (int(sides[1]), int(sides[2])) if w.right in (None, int(sides[1]) * int(sides[2])) else None
        rows = re.search(r'\b(\d+) rows (?:of|with|and) (\d+)\b', text)
        sizes = [int(re.sub(r'\D', '', one)) for one in said]
        found = [tuple(sizes)] if len(sizes) == 2 and len({re.sub(r'\d', '', one) for one in said}) == 2 else [(int(rows[1]), int(rows[2]))] if rows else []
    if len(found) != 1 or (w.right is not None and w.right != found[0][0] * found[0][1]):
        return None
    return found[0]


def says(w, n):
    return w.says(n) or claimed(w) == n


def bent(w):
    """An L as (the whole box, its real area, the corner that two long strips share), from six sides in order or from a box with a corner cut out. Else None."""
    text = re.sub(r'^\s*\d+[.)]\s+', '', w.text)
    if not re.search(r'\barea\b|how many (?:unit )?squares|square (?:units?|feet|inches|cm|meters?)', text) or 'perimeter' in text:
        return None
    if re.search(r'\bl[- ]?shape|\ban l\b', text) or re.search(r'\bcorner|\bcut (?:out|off|away)|missing', text):
        six = re.search(rf'(?<![\d./])(\d+){_U}(?:, (?:and )?| and )(\d+){_U}(?:, (?:and )?| and )(\d+){_U}(?:, (?:and )?| and )(\d+){_U}(?:, (?:and )?| and )(\d+){_U}(?:, (?:and )?| and )(\d+)(?![\d/]|\.\d)', text)
        found = None
        if six:
            s = [int(x) for x in six.groups()]
            for i in range(6):   # the two long sides meet in a corner, and the bite lies across from it
                a, b = s[i], s[(i + 1) % 6]
                if a == s[(i + 2) % 6] + s[(i + 4) % 6] and b == s[(i + 3) % 6] + s[(i + 5) % 6]:
                    # going round: a, b, then a's one part, b's one part, a's other part, b's other part. The bite is between parts three and four
                    found = (a * b, a * b - s[(i + 3) % 6] * s[(i + 4) % 6], s[(i + 2) % 6] * s[(i + 5) % 6]); break
        elif re.search(r'\b(?:cut|cuts|missing|removed|taken|takes|bite|without)\b', text) and not re.search(r'what(?: is|\'s) the area of the (?:piece|corner|part|small)|how (?:much|many)[^?]*(?:cut|removed)', text):
            two = pairs(w)
            if len(two) == 1:   # "8 cm tall and 6 cm wide. A corner of 4 cm by 3 cm is missing"
                size = re.search(rf'(?<![\d.])(\d+){_U} (?:long|tall|high|wide) and (\d+){_U} (?:long|tall|high|wide)\b', text)
                two = [(int(size[1]), int(size[2])), *two] if size else two
            if len(two) == 2 and max(two[0]) >= max(two[1]) and min(two[0]) >= min(two[1]) and two[0] != two[1]:
                (a, b), (c, d) = two; found = (a * b, a * b - c * d, None)
        long = re.search(rf'\b(?:two )?long(?:est)? sides\b[^.]*?\b(\d+){_U} and (\d+)(?![\d/]|\.\d)', text)
        arm = re.search(rf'\beach (?:arm|part|strip|leg) is (\d+){_U} (?:wide|thick)', text)
        if not found and long and arm:
            a, b, k = int(long[1]), int(long[2]), int(arm[1]); found = (a * b, a * k + (b - k) * k, k * k) if k < min(a, b) else None
        if not found and long and re.search(r'\bl[- ]?shape', text):   # the longest sides are named. The real area comes from the two parts, or from the key
            whole, parts = int(long[1]) * int(long[2]), pairs(w)
            real = sum(a * b for a, b in parts) if len(parts) == 2 else w.right
            if (real is not None and real < whole) or (len(parts) < 2 and claimed(w) == whole): found = (whole, real, None)
        if found and (w.right is None or w.right == found[1]):
            return found
    return None


@rule('adds_length_and_width')
def _(w): q = rectangle(w); return bool(q) and q[0] + q[1] != q[0] * q[1] and says(w, q[0] + q[1])
@rule('goes_around_the_box')
def _(w): q = rectangle(w); return bool(q) and 2 * (q[0] + q[1]) != q[0] * q[1] and says(w, 2 * (q[0] + q[1]))
@rule('counts_corner_twice')
def _(w): q = bent(w); return bool(q) and q[2] is not None and w.says(q[1] + q[2])
@rule('fills_the_missing_corner')
def _(w): q = bent(w); return bool(q) and says(w, q[0])
