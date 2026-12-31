"""Flea Market: metric units and conversion tables. Every rule works the slip out from the numbers in the problem."""
import re
from fractions import Fraction

from backend.games.mistakes import F, rule

_UNITS = {   # name: (kind, how big)
    'kilometers?|kms?': ('length', Fraction(1000)), 'meters?|metres?|m': ('length', Fraction(1)), 'centimeters?|centimetres?|cms?': ('length', Fraction(1, 100)), 'millimeters?|millimetres?|mms?': ('length', Fraction(1, 1000)),
    'kilograms?|kgs?': ('mass', Fraction(1000)), 'grams?|g': ('mass', Fraction(1)), 'milligrams?|mgs?': ('mass', Fraction(1, 1000)),
    'liters?|litres?|l': ('room', Fraction(1)), 'milliliters?|millilitres?|mls?': ('room', Fraction(1, 1000)),
}
_UNIT = '(' + '|'.join(sorted('|'.join(_UNITS).replace('?', '?').split('|'), key=len, reverse=True)) + r')\b'
_NUMBER = r'\d{1,3}(?:,\d{3})+(?![\d,]*\d)|\d+/\d+|\d*\.\d+|\d+'


def _size(name):
    return next(value for names, value in _UNITS.items() if re.fullmatch(names, name))


def numbers(text):
    return [F(x) for x in re.findall(_NUMBER, text)]


def metric(w):
    """'3 meters = ? centimeters' or 'How many grams are in 5 kg?': (3, 100), the amount and how many small ones one big one has. None when it is anything else."""
    have = re.findall(rf'(?<![\d.,/])({_NUMBER}) ?{_UNIT}', w.text)
    want = re.findall(rf'(?:how many|[=] ?(?:[?_]+)?|[?_]+|\bto|\bin|\binto) ?{_UNIT}', w.text)
    if len(have) != 1 or len(set(map(_size, want))) != 1:
        return None
    (kind, size), (other, small) = _size(have[0][1]), _size(want[0]); own = re.search(rf'\d ?{_UNIT}', w.words)
    if own and _size(own[1]) != (other, small): return None   # 3,000 mm for 3 meters in centimeters is another way to say it
    return (F(have[0][0]), size / small) if kind == other and size > small else None


@rule('smaller_unit_smaller_number')
def _(w):
    q, said = metric(w), numbers(w.words)
    return bool(q) and len(said) == 1 and q[0] > 0 and said[0] == q[0] / q[1]


@rule('wrong_power_of_ten')
def _(w):
    q, said = metric(w), numbers(w.words)
    return bool(q) and len(said) == 1 and q[0] > 0 and said[0] in [q[0] * 10 ** j for j in range(1, 5) if 10 ** j != q[1]]


def table(w):
    """'Feet: 1, 2, 5. Inches: 12, 24, __' or '1 week = 7 days, 4 weeks = ? days': the left side and the right side, None for a blank."""
    cell = r'(?:\d{1,3}(?:,\d{3})+(?!\d)|\d+(?!\.\d)|_+|\?)'
    value = lambda x: F(x) if x[0].isdigit() else None
    rows = re.findall(rf'([a-z]+)(?: \([a-z.]+\))? ?[:|] ?({cell}(?:(?:, ?| ?\| ?| and |, and | ){cell})+)', w.text)
    if len(rows) == 2:
        left, right = ([value(x) for x in re.findall(cell, row[1])] for row in rows)
    else:
        pairs = re.findall(rf'({cell}) [a-z]+ (?:= ?|is |are |equals? )({cell}) ?[a-z]+', w.text)
        if len(pairs) < 3: pairs = re.findall(rf'(?<!\d)({cell}) (?:is|=) ({cell})(?=[,;.]|$| ?\?)', w.text) or (re.findall(rf'({cell}), ?({cell})(?=;|$|\.)', w.text) if ';' in w.text else [])
        if len(pairs) < 3: return None
        left, right = [value(a) for a, _ in pairs], [value(b) for _, b in pairs]
    if len(left) != len(right) or None in left or None not in right or right[0] is None or not left[0]:
        return None
    rate = right[0] / left[0]
    if any(b <= a for a, b in zip(left, left[1:])) or any(y is not None and y != x * rate for x, y in zip(left, right)):
        return None
    return left, right, rate


def filled(w, slip):
    """Did the child fill every blank with the last row and one step more? slip(rate, rows) gives the steps to try."""
    q = table(w)
    if not q: return False
    left, right, rate = q; said, true = numbers(w.words), [x * rate for x in left]
    blanks = [i for i, y in enumerate(right) if y is None]
    if len(said) == len(right): given = said
    elif len(said) == len(blanks): given = [said[blanks.index(i)] if i in blanks else y for i, y in enumerate(right)]
    else: return False
    if given == true or any(y is not None and y != given[i] for i, y in enumerate(right)): return False
    return any(all(given[i] == given[i - 1] + step for i in blanks) for step in slip(rate, left, right))


@rule('adds_one_each_time')
def _(w): return filled(w, lambda rate, left, right: [1] if rate != 1 else [])


@rule('misses_the_jump_in_the_table')
def _(w):
    def steps(rate, left, right):
        done = [y for y in right if y is not None]
        jumps = [b - a for a, b in zip(left, left[1:])]
        return [step for step in ({rate} | ({done[1] - done[0]} if len(done) > 1 and right[1] is not None else set())) if step != 1] if max(jumps) > min(jumps) or min(jumps) > 1 else []
    return filled(w, steps)
