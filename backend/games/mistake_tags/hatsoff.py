"""Hats Off: adding and subtracting big whole numbers column by column. Every number comes from the problem itself."""
import re

from backend.games.mistakes import rule


def _whole(text):
    return [int(n) for n in re.findall(r'(?<![\d./])\d+(?![\d/]|\.\d)', re.sub(r'(?<=\d),(?=\d{3}(?!\d))', '', text or ''))]


def _said(w):
    found = _whole(w.kid)
    return found[0] if len(found) == 1 else None


def _task(w, sign):
    """(a, b, right) when the problem, or the working of its key, is one plus or one minus with two whole numbers. Else None."""
    words = {'+': r'\badd\b|\bsum\b|\bplus\b', '-': r'\bsubtract\b|\bdifference\b|\bminus\b'}[sign]
    text = re.sub(r'^\s*\d+[.)]\s+', '', re.sub(r'(?<=\d),(?=\d{3}(?!\d))', '', w.text))
    for part in (text, re.split('[=≈]', re.sub(r'(?<=\d),(?=\d{3}(?!\d))', '', w.check))[0]):
        found = re.fullmatch(rf'[^\d]*(\d+) ?{re.escape(sign)} ?(\d+)[^\d+*/×÷-]*', part)
        if found:
            pair = int(found[1]), int(found[2]); break
    else:
        seen = _whole(text)
        if not re.search(words, text) or re.search(r'\d ?[-+×÷*/] ?\d', text) or len(seen) != 2:
            return None
        pair = (seen[1], seen[0]) if sign == '-' and re.search(r'subtract \d+ from|\d+ less than', text) else tuple(seen)
    a, b = pair
    right = a + b if sign == '+' else a - b
    key = _whole(w.answer)
    if right < 0 or (w.answer and (len(key) != 1 or key[0] != right)):
        return None
    return a, b, right


def _digits(n, size):
    return [n // 10 ** i % 10 for i in range(size)]


@rule('misaligns_place_values')
def _(w):
    q = _task(w, '+')
    if not q or len(str(q[0])) == len(str(q[1])):
        return False
    a, b = sorted(q[:2], reverse=True)
    return _said(w) == a + b * 10 ** (len(str(a)) - len(str(b))) != q[2]


@rule('forgets_the_carried_one')
def _(w):
    q = _task(w, '+')
    if not q:
        return False
    size = max(len(str(q[0])), len(str(q[1])))
    A, B, made = _digits(q[0], size), _digits(q[1], size), {(0, 0)}   # (what is written so far, the 1 that waits)
    for i in range(size):
        made = {(done + (A[i] + B[i] + use) % 10 * 10 ** i, (A[i] + B[i] + use) // 10) for done, waits in made for use in {0, waits}}
    ends = {done + use * 10 ** size for done, waits in made for use in {0, waits}}
    return _said(w) in ends - {q[2]}


def _down(w):
    q = _task(w, '-')
    if not q:
        return None
    size = len(str(q[0]))
    return _digits(q[0], size), _digits(q[1], size), q[2]


@rule('regroups_across_zeros')
def _(w):
    q = _down(w)
    if not q or not any(x < y for x, y in zip(q[0], q[1])):
        return False
    return _said(w) == sum(abs(x - y) * 10 ** i for i, (x, y) in enumerate(zip(q[0], q[1]))) != q[2]


@rule('zero_keeps_ten_after_lending')
def _(w):
    q = _down(w)
    if not q:
        return False
    top, low, right = list(q[0]), q[1], q[2]
    kept, made = False, 0
    for i in range(len(top)):
        if top[i] < low[i]:
            j = i + 1
            while j < len(top) and top[j] == 0:
                j += 1
            if j == len(top):
                return False
            top[j] -= 1
            for k in range(i + 1, j):   # each 0 on the way should keep nine
                top[k], kept = 10, True
            top[i] += 10
        made += (top[i] - low[i]) * 10 ** i
    return kept and _said(w) == made != right
