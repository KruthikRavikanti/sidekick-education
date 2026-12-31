"""Rules for Bubble Wrap Post (K.CC.A.1): what a child writes in a line of numbers, by ones to 20 or by tens to 100."""
import re

from backend.games.mistakes import rule

_LINE = re.compile(r'(?:\d+|_+|\?)(?:\s*,\s*(?:and\s+)?(?:\d+|_+|\?)){2,}')


_NAMES = dict(zip('eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety'.split(), list(range(11, 21)) + [30, 40, 50, 60, 70, 80, 90]))


def _missing(w, step):
    """The numbers that belong in the blanks, with the last number written before each: [(right, before), ...], or []."""
    found = _LINE.search(w.text)
    if found:
        cells = [int(c) if c.isdigit() else None for c in re.findall(r'\d+|_+|\?', found[0])]
        known = [(i, v) for i, v in enumerate(cells) if v is not None]
        if len(known) < 2 or any(v != known[0][1] + (i - known[0][0]) * step for i, v in known): return []
        full = [known[0][1] + (i - known[0][0]) * step for i in range(len(cells))]
        return [(v, v - step) for v, cell in zip(full, cells) if cell is None]
    after = re.search(r'\b(?:right |just |next )?after (\d+)\b', w.text)
    named = set(re.findall(r'\b(' + '|'.join(_NAMES) + r')\b', w.text))   # "Write the number seventeen."
    if len(named) == 1 and re.search(r'\bwrite\b[^.]*\b(?:number|digits?)\b', w.text) and not re.findall(r'\d', w.text):
        n = _NAMES[named.pop()]; return [(n, None)] if step == 1 or n % 10 == 0 else []
    if after and len(re.findall(r'\d+', w.text)) == 1: return [(int(after[1]) + step, int(after[1]))]
    return []


def _tens(w):
    if not re.search(r'\bwrite\b[^.]*\bnumber\b', w.text) and not re.search(r'\bby (?:tens|10s?)\b', w.text) and not re.search(r'\d0\s*,', w.text): return []
    return [q for q in _missing(w, 10) if 20 <= q[0] <= 100]


def _wrote_all(w, right, slip):
    """Every number the child wrote is the right one or what the slip gives, in order, and at least one is the slip."""
    said = [int(n) for n in re.findall(r'\d+', w.kid)]
    return bool(right) and len(said) == len(right) and all(n in (r, s) for n, r, s in zip(said, right, slip)) and any(n == s != r for n, r, s in zip(said, right, slip))


@rule('mixes_ones_into_tens')
def _(w): q = _tens(w); return _wrote_all(w, [r for r, _ in q], [None if before is None else before + 1 for _, before in q])


@rule('teens_for_tens')
def _(w): q = _tens(w); return _wrote_all(w, [r for r, _ in q], [10 + r // 10 if r < 100 else r for r, _ in q])


def _ones(w): return [q for q in _missing(w, 1) if 1 <= q[0] <= 20]


@rule('skips_a_number')
def _(w):
    whole = re.search(r'\bcount (?:on )?from (\d+) to (\d+)\b', w.text)   # count from 14 to 18: one number in the middle is left out
    if whole and len(re.findall(r'\d+', w.text)) == 2 and 0 < int(whole[1]) < int(whole[2]) <= 20:
        row, said = list(range(int(whole[1]), int(whole[2]) + 1)), [int(n) for n in re.findall(r'\d+', w.kid)]
        return len(said) == len(row) - 1 and any(said == row[:i] + row[i + 1:] for i in range(1, len(row) - 1))
    q = _ones(w); return len(q) == 1 and q[0][1] is not None and _wrote_all(w, [q[0][0]], [q[0][0] + 1])


@rule('teen_digits_swapped')
def _(w):
    q = [r for r, _ in _ones(w)]
    return _wrote_all(w, q, [int(str(r)[::-1]) if 12 <= r <= 19 else r for r in q])
