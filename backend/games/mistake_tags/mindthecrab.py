"""Mind the Crab: adding and taking away three-digit numbers. The new ten left out is in gumcamel.py, smaller from larger too."""
from backend.games.mistakes import rule


def _two(w, sign):
    """The two whole numbers of `a sign b`, up to 999, and their digits from the ones up. None when the answer key says something else."""
    q = w.two(sign)
    if not q or not (q[0].isdigit() and q[2].isdigit()):
        return None
    a, b = int(q[0]), int(q[2])
    if max(a, b) > 999 or max(a, b) < 10:
        return None
    result = a + b if sign == '+' else a - b
    if result < 0 or (w.right is not None and w.right != result) or len([x for x in w.text.replace('=', ' ').split() if x == sign]) > 1:
        return None
    return a, b, [a // 10 ** i % 10 for i in range(3)], [b // 10 ** i % 10 for i in range(3)], result


@rule('carries_every_time')
def _(w):
    q = _two(w, '+')
    if not q:
        return False
    _a, _b, A, B, right = q
    size, extra, carry, seen = max(len(str(q[0])), len(str(q[1]))), 0, 0, False
    for place in range(size - 1):
        total = A[place] + B[place] + carry
        if total > 9:
            seen = True   # carrying is needed somewhere: that is where the habit comes from
        else:
            extra += 10 ** (place + 1)
        carry = 1   # the child carries a 1, needed or not
    # only where the extra 1 does not make a new ten itself, so that one thing alone explains the answer
    return seen and extra in (10, 100) and w.says(right + extra)


@rule('trade_not_paid')
def _(w):
    q = _two(w, '-')
    if not q:
        return False
    _a, _b, A, B, right = q
    ones = A[0] < B[0]
    tens = A[1] - ones < B[1]
    unpaid = {0} | ({10} if ones else set())
    unpaid = {x + y for x in unpaid for y in ({0, 100} if tens else {0})} - {0}
    if ones and A[1] == B[1]:
        unpaid.discard(110)   # with the ten still there nobody would open a hundred
    return bool(unpaid) and w.says(*[right + x for x in unpaid])
