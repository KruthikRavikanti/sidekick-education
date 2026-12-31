"""Dust Bunny Castle (5.NBT.B.5): products by the standard algorithm, and estimates that check them. The numbers are read with their commas."""
import re

from backend.games.mistakes import rule

_N = r'(\d{1,3}(?:,\d{3})+|\d+)(?!\d|[./]\d)'
_ABOUT = r'\b(?:estimate|estimated|estimation|about|round|rounded|rounding)\b'


def _int(text): return int(text.replace(',', ''))


def _factors(w):
    """The two whole numbers that are multiplied, from the problem or else from the key's own working, or None."""
    for text in (w.text, w.check.split('=')[0]):
        found = re.findall(rf'(?<![\d.,/]){_N}\s*[x×*]\s*{_N}', text)
        if len(found) == 1: return tuple(map(_int, found[0]))
        if found: return None
    return None


def _said(w):
    """The one number the child wrote, with its commas, or None."""
    found = re.findall(rf'(?<![\d.,/]){_N}', w.kid)
    return _int(found[0]) if len(found) == 1 and not re.search(r'\d[./]\d', w.kid) else None


def _product(w):
    q = _factors(w)
    if not q or min(q) < 2 or max(q) < 12 or re.search(_ABOUT, w.text): return None
    right = _said_number(w.answer)
    return q if right is None or right == q[0] * q[1] else None


def _said_number(text):
    found = re.findall(rf'(?<![\d.,/]){_N}', text)
    return _int(found[-1]) if found else None


def _row(top, digit):
    """One row of the algorithm when what is carried joins the next digit before it is multiplied."""
    digits, carry, out, place = [int(c) for c in str(top)[::-1]], 0, 0, 1
    for i, d in enumerate(digits):
        made = (d + carry) * digit
        last = i == len(digits) - 1
        out += (made if last else made % 10) * place
        carry, place = made // 10, place * 10
    return out


def _carried_first(top, bottom): return sum(_row(top, int(c)) * 10 ** i for i, c in enumerate(str(bottom)[::-1]))


@rule('carry_is_multiplied_too')
def _(w):
    q = _product(w); said = _said(w)
    if not q or said is None or said == q[0] * q[1]: return False
    ways = [q] if len(str(q[1])) < len(str(q[0])) else [q[::-1]] if len(str(q[0])) < len(str(q[1])) else [q, q[::-1]]
    return said in [_carried_first(a, b) for a, b in ways]


@rule('no_placeholder_zero')
def _(w):
    q = _product(w); said = _said(w)
    if not q or said is None or said == q[0] * q[1]: return False
    return any(10 < b < 100 and b % 10 and said == a * (b // 10) + a * (b % 10) for a, b in (q, q[::-1]) if len(str(a)) >= len(str(b)))


@rule('off_by_a_power_of_ten')
def _(w):
    found = re.search(rf'(?<![\d.,/]){_N}\s*[x×*]\s*{_N}\s*(?:=|is|equals)\s*{_N}', w.text); q, said = _factors(w) if re.search(r'\bestimate\b', w.text) else None, _said(w)
    if not found and q and said and min(q) >= 12:   # its own estimate, ten times too big or too small. One zero short where 6 × 5 brings a zero is the other mistake
        (a, p), (b, r) = _front(q[0]), _front(q[1]); near = a * p * b * r
        return said == near * 10 or said * 10 == near and a * b % 10 != 0
    if not found or not w.yes: return False
    a, b, claim = map(_int, found.groups())
    return claim > 0 and any(abs(claim * p - a * b) * 20 <= a * b or abs(claim - a * b * p) * 20 <= a * b * p for p in (10, 100))


def _front(n):
    """612 is about 600: (6, 100)."""
    place = 10 ** (len(str(n)) - 1); lead = (2 * n + place) // (2 * place)
    return (1, place * 10) if lead == 10 else (lead, place)


@rule('zero_of_the_product_used_up')
def _(w):
    said = _said(w); pairs = [tuple(map(_int, x)) for x in re.findall(rf'(?<![\d.,/]){_N}\s*[x×*]\s*{_N}', w.text)]
    if len(pairs) < 2: q = _factors(w)   # "Estimate 612 × 48. Use 600 × 50." names the same estimate twice
    else: q = pairs[0] if len({tuple(map(_front, x)) for x in pairs}) == 1 else None
    if not q or said is None or min(q) < 12 or not (re.search(_ABOUT, w.text) or all(n == _front(n)[0] * _front(n)[1] for n in q)) or said in map(_int, re.findall(rf'=\s*{_N}', w.text)): return False
    (a, p), (b, r) = _front(q[0]), _front(q[1]); near = a * p * b * r; right = _said_number(w.answer)
    return a * b % 10 == 0 and said * 10 == near and (right is None or abs(right - near) * 4 <= near)
