"""Wide Awake Wim (1.OA.B.4): taking away as looking for the part that is missing."""
import re

from backend.games.mistakes import F, rule

_BLANK = r'(?:\?|_+|□|▢|\[ ?\]|\( ?\)|blank)'


def _clean(w):
    return re.sub(r'^\s*\d+[.)]\s+', '', w.raw.casefold())


def _missing(w):
    """`8 + ? = 10`, `? + 8 = 10` or `10 = 8 + ?`: (8, 10). None when there is none, or when two different ones are there."""
    text, found = _clean(w), set()
    for a, c in re.findall(rf'(?<![\d,+\-/] )(?<!\d\. )(?<![\d.,/+-])(\d+) ?\+ ?{_BLANK} ?= ?(\d+)(?! ?[-+/\d]|[.,]\d)', text): found.add((int(a), int(c)))
    for a, c in re.findall(rf'(?<![+\-] ){_BLANK} ?\+ ?(\d+) ?= ?(\d+)(?! ?[-+/\d]|[.,]\d)', text): found.add((int(a), int(c)))
    for c, a, b in re.findall(rf'(?<![\d.,/+-])(\d+) ?= ?(?:(\d+) ?\+ ?{_BLANK}|{_BLANK} ?\+ ?(\d+))(?! ?[-+/\d]|[.,]\d)', text): found.add((int(a or b), int(c)))
    return found.pop() if len(found) == 1 else None


def _away(w):
    """`10 - 8` as the only take-away in the problem: (8, 10)."""
    found = set(re.findall(r'(?<![\d.,/+-])(?<![-+] )(\d+) ?- ?(\d+)(?! ?[-+/\d]|[.,]\d)', _clean(w))); q = found.pop() if len(found) == 1 else None
    return (int(q[1]), int(q[0])) if q else None


def _said(w):
    found = re.findall(r'\d+', w.kid); return int(found[0]) if len(found) == 1 and not re.search(r'[-+*×÷/.=]', w.kid) else None


def _wanted(w):
    """`has 4 stamps and wants 13. How many more?`: (4, 13), when these are the only numbers."""
    text = _clean(w); m = re.search(r'\b(?:has|have|had|got|with) (\d+)\b[^?]*\b(?:wants?|needs?|until|to get to|to have)\b[^?]*?\b(\d+)\b[^?]*\bhow many more\b', text)
    return (int(m[1]), int(m[2])) if m and len(re.findall(r'\d+', text)) == 2 and int(m[1]) < int(m[2]) else None


def _pair(w):
    m, t = _missing(w) or _wanted(w), _away(w)
    if m and t and m != t: return None
    q = m or t; return q if q and 0 < q[0] < q[1] <= 20 and w.right in (None, F(q[1] - q[0])) else None


@rule('miscounts_instead_of_adding_up')
def _(w): q, k = _pair(w), _said(w); return bool(q) and k is not None and abs(k - (q[1] - q[0])) == 1 and k not in q
# only when the problem shows the plus: 10 - 8 = 18 alone is a minus read as a plus
@rule('adds_the_total_too')
def _(w): q = _pair(w); return bool(q) and (q in (_missing(w), _wanted(w)) or bool(re.search(r'\b(?:use|think)\b[^.]*\badd', _clean(w)))) and _said(w) == q[0] + q[1]
