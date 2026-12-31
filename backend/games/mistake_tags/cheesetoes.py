"""Cheese Toes: adding ones or tens to a two-digit number. Read from the two numbers in the problem."""
import re

from backend.games.mistakes import rule


def _pair(w):
    """34 + 5 or 5 + 34: (34, 5). Only when the problem is one plain sum of two whole numbers under 100."""
    if re.search(r'\babout\b|estimate|round|closest|nearest|expression|equation|digit|how many (?:tens|ones)', w.text): return None
    q = w.two('+')
    if not q or not all(re.fullmatch(r'\d{1,2}', x) for x in (q[0], q[2])): return None
    if re.search(r'\d ?\+ ?\d+ ?\+ ?\d|\+ ?[?_]', w.text): return None
    a, b = int(q[0]), int(q[2])
    return (a, b) if w.right == a + b else None


def _with_ones(w):
    p = _pair(w)
    if not p: return None
    big, small = max(p), min(p)
    return (big, small) if big > 9 and 0 < small < 10 else None


def _with_tens(w):
    p = _pair(w)
    if not p or min(p) < 10 or (p[0] % 10 == 0) == (p[1] % 10 == 0): return None
    return (p[1], p[0]) if p[0] % 10 == 0 else p


@rule('adds_the_ones_to_the_tens')
def _(w): p = _with_ones(w); return bool(p) and w.says(p[0] + 10 * p[1])


@rule('every_digit_is_just_ones')
def _(w): p = _with_ones(w); return bool(p) and w.says(p[0] // 10 + p[0] % 10 + p[1])


@rule('tens_added_to_the_ones')
def _(w): p = _with_tens(w); return bool(p) and w.says(p[0] + p[1] // 10)


@rule('forgets_the_ones')
def _(w): p = _with_tens(w); return bool(p) and w.says(p[0] - p[0] % 10 + p[1])
