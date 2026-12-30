"""Hat Trick: facts with 0, and division as "how many groups". Everything is read from the numbers of the problem."""
import re

from backend.games.mistakes import F, rule


@rule('times_zero_keeps_the_number')
def _(w):
    q = w.two('×')
    if q:
        a, b = F(q[0]), F(q[2])
    else:   # "6 empty jars with 0 marbles in each"
        found = [int(x) for x in re.findall(r'(?<![\d./])\d+(?![\d./])', re.sub(r'\b(?:zero|no)\b', '0', w.text))]
        if len(found) != 2 or not re.search(r'\beach\b|\bevery\b', w.text) or re.search(r'[+÷-]', w.text):
            return False
        a, b = found
    return (a == 0) != (b == 0) and w.says(a + b)


def _shares(w):
    q = w.two('÷')
    a, b = (F(q[0]), F(q[2])) if q else (None, None)
    return (a, b) if b and b > 1 and a % b == 0 and a > b else None


@rule('takes_one_group_away')
def _(w): q = _shares(w); return bool(q) and q[0] - q[1] != q[0] / q[1] and w.says(q[0] - q[1])
@rule('skip_count_lost_track')
def _(w): q = _shares(w); return bool(q) and w.says(q[0] / q[1] - 1, q[0] / q[1] + 1) and w.k != q[0] - q[1]
