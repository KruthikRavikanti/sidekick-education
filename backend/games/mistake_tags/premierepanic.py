"""Premiere Panic: area and circumference of a circle, and the wedges that line up into a near-rectangle. All numbers come from the problem itself."""
import re
from math import isclose, pi

from backend.games.mistakes import rule

_PIS = (3.14, 3.1416, pi, 22 / 7)
_N = r'(\d+(?:\.\d+)?)'


def _plain(text):
    text = text.casefold().replace('²', '^2').replace('π', 'pi').replace('·', '×').replace('*', '×')
    text = re.sub(r'(?<=\d)\s*(?:square |sq\.? )?(?:cm|mm|km|m|in|ft|yd|inches|feet|meters|centimeters|units?)(?:\^2|2)?\b\.?', '', text)
    return re.sub(r'\s+', '', re.sub(r'\bx\b|(?<=\d)x(?=\d)', '×', text)).replace('(', '×').replace(')', '').replace('××', '×')


def _in_pi(text):
    """A number as so many times π: `36π`, `π × 36`, `π × 6²`, `2 × π × 3`. None when there is no π in it, or a letter."""
    t = _plain(text).rstrip('.')
    found = re.fullmatch(rf'(?:a=|c=)?{_N}?×?pi×?{_N}?(\^2)?', t)
    if not found or not (found[1] or found[2]) or (found[3] and not found[2]): return None
    return float(found[1] or 1) * float(found[2] or 1) ** (2 if found[3] else 1)


def _is(text, coefficient):
    """The text says coefficient × π, with π left in or multiplied out and rounded in the usual ways."""
    left = _in_pi(text)
    if left is not None: return isclose(left, coefficient)
    t = re.sub(r'(?<=\d),(?=\d{3})', '', _plain(text)); t = re.sub(r'^(?:a|c|area|circumference|about|=|≈)+', '', t).rstrip('.')
    if not re.fullmatch(r'\d+(?:\.\d+)?', t): return False
    places = len(t.split('.')[1]) if '.' in t else 0
    return any(isclose(float(t), round(coefficient * p, places), abs_tol=10 ** -places * 0.51 if places else 0.01) for p in _PIS)


def _radius(text):
    """(radius, True when the problem gives the whole width). None when there is not exactly one of them."""
    r = re.findall(rf'\bradius(?: of (?:a|an|the|this|his|her|its)(?: [a-z]+){{1,3}})?(?: of| is| =|:)? {_N}|{_N}[- ]?(?:cm|m|in|ft|inch|foot|meter)?s?[- ]radius', text)
    d = re.findall(rf'\bdiameter(?: of (?:a|an|the|this|his|her|its)(?: [a-z]+){{1,3}})?(?: of| is| =|:)? {_N}|{_N}[- ]?(?:cm|m|in|ft|inch|foot|meter)?s? diameter|{_N} ?[a-z]* (?:across|wide)\b', text)
    if len(r) + len(d) != 1: return None
    return (float(next(x for x in r[0] if x)), False) if r else (float(next(x for x in d[0] if x)) / 2, True)


def circle(w):
    """('area' or 'around', radius) for one whole circle. Else None."""
    text = w.text
    if re.search(r'\b(?:wedges?|slices|half|semi|quarter|sector|cylinder|cone|sphere|volume|shaded|times|match|order|ring)\b|semicircle', text): return None
    area, around = 'area' in text or bool(re.search(r'\bsquare (?:inch|feet|foot|cm|centi|meter|yard|mile|unit|m\b)', text)) and 'circumference' not in text, bool(re.search(r'circumference|distance around|\baround\b|\bperimeter\b', text)); size = _radius(text)
    return None if area == around or not size else ('area' if area else 'around', size[0])


def wedges(w):
    """What is asked about the wedges in a row: 'area', 'base' or 'all'. None when the problem is about something else."""
    text = w.text
    if not re.search(r'\b(?:near|almost)[- ]rectangle\b|\brearranged circle\b', text) and (not re.search(r'\b(?:wedges|slices|sectors)\b', text) or not re.search(r'rectangle|parallelogram|line (?:them|up)|rearranged', text)): return None
    asks = re.split(r'(?<=[.!])\s+', text)[-1]; area = 'area' in asks; base = bool(re.search(r'\bbase\b|\blong\b|\blength\b|\bwide\b|\bwidth\b', asks))
    return 'all' if (area and base) or 'fill it in' in asks else 'area' if area else 'base' if base else None


def _after(text, words):
    found = re.search(rf'\b(?:{words})\b[^0-9π]*?((?:\d[\d.]*\s*[×x*]?\s*)?(?:π|pi)[^,;.a-z]*(?:[x×*]\s*r(?:\^2|²)?)?|\d[\d.]*)', text)
    return found[1].strip() if found else ''


_ALL_ROUND, _DOUBLE = re.compile(r'2×?pi×?r(?!\^)'), re.compile(r'2×?pi×?r\^2')


@rule('wedges_make_the_rim_formula')
def _(w):
    asks = wedges(w); size = _radius(w.text)
    if asks != 'area' : return False
    if re.fullmatch(r'(?:a=|area=)?(?:2×?pi×?r|pi×?d)', _plain(w.kid)): return True
    return bool(size) and size[0] != 2 and _is(w.kid, 2 * size[0]) and not _is(w.kid, size[0] ** 2)


@rule('base_is_the_whole_way_round')
def _(w):
    if re.match(r'\s*(?:\d+[.)] )?true or false', w.text):   # the base is (as long as) the whole circumference: true
        return bool(wedges(w)) and bool(re.search(r'\bbase\b[^.]*\bwhole circumference\b', w.text)) and not re.search(r"\bhalf\b|\bnot\b|n't\b", w.text) and w.yes and bool(re.match(r'\s*(?:false|no)\b', w.answer.casefold()))
    asks, size, said = wedges(w), _radius(w.text), _plain(w.kid)
    if not asks: return False
    if asks == 'area': return bool(re.fullmatch(r'(?:a=|area=)?2×?pi×?r\^2', said)) or bool(size) and size[0] != 1 and _is(w.kid, 2 * size[0] ** 2)
    if asks == 'all':
        if size: return any(part and _is(part, 2 * size[0]) for part in [_after(w.words, 'base|wide|long')]) and not re.search('half', said)
        return bool(_DOUBLE.search(said)) or bool(re.search(r'base(?:is|=|:)?(?:the|the?whole)?(?:circumference)?=?×?2×?pi×?r', said)) and not re.search('half', said)
    if size: return _is(w.kid, 2 * size[0]) and not _is(w.kid, size[0])
    if re.fullmatch(r'(?:the)?(?:whole)?circumference|2×?pi×?r', said): return True
    rim = re.search(rf'circumference(?: of (?:a|the|this) circle)?(?: is| of| =)? {_N}', w.text)
    return bool(rim) and re.fullmatch(r'\d+(?:\.\d+)?', said.rstrip('.')) is not None and isclose(float(said.rstrip('.')), float(rim[1]))


@rule('mixes_up_the_circle_formulas')
def _(w):
    q = circle(w)
    if not q or q[1] == 2: return False
    around, inside = 2 * q[1], q[1] ** 2
    return _is(w.kid, around if q[0] == 'area' else inside) and not _is(w.kid, inside if q[0] == 'area' else around)


@rule('whole_width_as_radius')
def _(w):
    q = circle(w)
    return bool(q) and _is(w.kid, 4 * q[1] ** 2 if q[0] == 'area' else 4 * q[1]) and not _is(w.kid, q[1] ** 2 if q[0] == 'area' else 2 * q[1])
