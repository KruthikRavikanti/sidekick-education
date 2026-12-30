"""Bubblegum Camel: adding and subtracting 3-digit numbers. Every rule works the slip out from the numbers in the problem."""
import re

from backend.games.mistakes import rule


def two(w, sign):
    """The two whole numbers that are added or taken away: from '358 + 276', from the working in the key, or the only two numbers of a story whose right answer fits."""
    found = w.two(sign)
    if found and found[0].isdigit() and found[2].isdigit():
        a, b = int(found[0]), int(found[2])
    else:
        plain = re.sub(r'(?<=\d),(?=\d{3}\b)', '', w.text)
        numbers = [int(x) for x in re.findall(r'(?<![\d./])\d+(?![\d/]|\.\d)', plain)]
        if len(numbers) != 2: return None
        a, b = numbers if sign == '+' else sorted(numbers, reverse=True)
        words = r'\bsum\b|in all|altogether|\btotal\b|\badd\b|\bplus\b' if sign == '+' else r'\bdifference\b|\bsubtract|\bminus\b|\bleft\b'
        if w.right != (a + b if sign == '+' else a - b) and not (w.right is None and re.search(words, w.text)): return None
    if not (0 < b <= 999 and 0 < a <= 999 and (sign == '+' or b < a)): return None
    return a, b, digits(a), digits(b)


def digits(n):
    return [n // 100, n // 10 % 10, n % 10]


def said(w):
    text = re.sub(r'(?<=\d),(?=\d{3}\b)', '', w.words)
    found = re.findall(r'\d+', text)
    return int(found[0]) if len(found) == 1 and not re.search(r'\d[./]\d', text) else None


@rule('leaves_out_the_new_ten')
def _(w):
    q = two(w, '+')
    if not q or q[0] + q[1] > 999: return False
    _, _, A, B = q; h, t, o = (x + y for x, y in zip(A, B)); found = set()
    for ten in ({0, 1} if o > 9 else {0}):   # was the new ten added, or left out? The same for the new hundred
        for hundred in ({0, 1} if t + ten > 9 else {0}):
            if (o > 9 and not ten) or (t + ten > 9 and not hundred): found.add((h + hundred) * 100 + (t + ten) % 10 * 10 + o % 10)
    return said(w) in found - {q[0] + q[1]}


@rule('writes_two_digits_in_one_place')
def _(w):
    q = two(w, '+')
    if not q: return False
    a, b, A, B = q; size = max(len(str(a)), len(str(b))); sums = [x + y for x, y in zip(A, B)][3 - size:]; found = set()

    def write(place, extra, tail, slip):
        """From the ones to the left: in every place with 10 or more the child trades, or writes both digits."""
        n = sums[place] + extra
        if place == 0:
            if slip: found.add(int(str(n) + tail))
            return
        if n > 9:
            write(place - 1, 1, str(n % 10) + tail, slip); write(place - 1, 0, str(n) + tail, True)
        else:
            write(place - 1, 0, str(n) + tail, slip)
    write(size - 1, 0, '', False)
    return said(w) in found - {a + b}


@rule('stuck_at_zero')
def _(w):
    q = two(w, '-')
    if not q or q[2][1] != 0 or q[2][2] >= q[3][2]: return False
    a, b, A, B = q
    never_paid = (A[0] - 1 - B[0]) * 100 + (10 - B[1]) * 10 + A[2] + 10 - B[2] if 0 < B[1] and A[0] > B[0] else None   # the zero became ten tens and still has them all
    nothing = (A[0] - B[0]) * 100   # nothing there, so nothing is written
    return said(w) in {never_paid, nothing} - {None, a - b}


@rule('takes_smaller_from_larger')
def _(w):
    q = two(w, '-')
    if not q or not any(x < y for x, y in zip(q[2], q[3])): return False
    return said(w) == int(''.join(str(abs(x - y)) for x, y in zip(q[2], q[3]))) != q[0] - q[1]
