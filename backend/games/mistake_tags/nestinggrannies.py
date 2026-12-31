"""The mistakes of Nesting Grannies: a pattern from a rule such as `multiply by 3`, and in and out tables with one rule."""
import re
from fractions import Fraction

from backend.games.mistakes import rule

_WORDS = {'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9}


def _said(w):
    return [int(n) for n in re.findall(r'\d+', re.sub(r'(?<=\d),(?=\d{3}(?!\d))', '', w.words))]


def _rule(w):
    """('×', 3) for `multiply by 3`, `times 3` or `× 3`, and ('+', 4) for `add 4`. None when there is no single rule."""
    text = re.sub(r'\b(' + '|'.join(_WORDS) + r')\b', lambda m: str(_WORDS[m[1]]), w.text)
    times = re.findall(r'(?:multipl(?:y|ying)(?: each number| the number| it)? by|times|[×*]|\bx) ?(\d+)', text)
    plus = re.findall(r'(?:\badd(?:ing)?|\bplus|\+) ?(\d+)', text)
    if re.search(r'divid|subtract|take away|minus|÷| - ', text) or len(set(times)) + len(set(plus)) != 1:
        return None
    return ('×', int(times[0])) if times else ('+', int(plus[0]))


def _back(w):
    """The rule of a table, also when it takes away: ('-', 5) for `subtract 5`. `3 times as big` is × 3."""
    text = re.sub(r'\b(' + '|'.join(_WORDS) + r')\b', lambda m: str(_WORDS[m[1]]), w.text)
    share = re.findall(r'\bdivid(?:e|ed|ing)(?: it)? by ?(\d+)|÷ ?(\d+)', text)
    if len(set(share)) == 1 and not re.search(r'multipl|\badd|\bplus|times|subtract|minus|[×*+]', text): return '÷', int(max(share[0]))
    less = re.findall(r'(?:\bsubtract(?:ing)?|\btake away|\bminus) ?(\d+)', text); big = re.findall(r'\b(\d+) times as (?:big|many|much|large|long)\b', text)
    if len(set(less)) == 1 and not re.search(r'multipl|\badd|\bplus|divid|times|[×*÷+]', text): return '-', int(less[0])
    if len(set(big)) == 1 and not re.search(r'multipl|\badd|\bplus|divid|subtract|minus|[×*÷+]', text): return '×', int(big[0])
    return _rule(w)


def _hole(w):
    """A table in one line with one box empty, `Input: 20, 34, ___. Output: 15, 29, 40`: ('out', 40), the number next to the hole."""
    rows = [re.search(rf'\b(?:{name})s?(?: numbers?)?: ?((?:(?:\d+|_+|\?)(?:, ?| and |\b|(?=[.\s]|$)) ?)+)', w.text) for name in ('input|in', 'output|out')]
    if not all(rows): return None
    a, b = (re.findall(r'\d+|_+|\?', row[1]) for row in rows)
    holes = [i for i, pair in enumerate(zip(a, b)) if not (pair[0].isdigit() and pair[1].isdigit())]
    if len(a) != len(b) or len(holes) != 1: return None
    x, y = a[holes[0]], b[holes[0]]
    return ('in', int(x)) if x.isdigit() else ('out', int(y)) if y.isdigit() else None


def _start(w):
    m = re.search(r'(?:start(?:s|ing)?(?: number)?(?: is| at| with|:)?|first (?:number|term) is|begin(?:s|ning)? (?:at|with)) ?(?:the number )?(\d+)', w.text)
    return int(m[1]) if m else None


def _run(first, count, step):
    out = [first]
    while len(out) < count:
        out.append(step(out[-1]))
    return out


@rule('rule_used_once')
def _(w):
    found, start, said = _rule(w), _start(w), _said(w)
    if not found or start is None or len(said) < 3:
        return False
    sign, n = found
    once = start * n if sign == '×' else start + n
    if n == 1:
        return False
    slip = _run(once, len(said) + 1, lambda v: v + 1)
    return said in (slip[:len(said)], [start] + slip[:len(said) - 1])


@rule('times_rule_used_as_plus')
def _(w):
    found, start, said = _rule(w), _start(w), _said(w)
    goes = re.search(r'\b(?:number of [a-z]+ )?(doubles?|triples?)\b', w.text); after = re.search(r'\bafter (\d+) (?:[a-z]+)', w.text)
    if not found and goes and after:   # 4 leaves, doubles every week, after 3 weeks: 4 + 2 + 2 + 2
        rest = re.findall(r'\d+', w.text.replace(after[0], ' ', 1)); n, k = 2 if goes[1].startswith('double') else 3, int(after[1])
        return len(rest) == 1 and 1 < k < 12 and w.right == int(rest[0]) * n ** k and w.k not in (int(rest[0]) * n * k, int(rest[0]) * n) and w.says(Fraction(int(rest[0]) + n * k))
    line = re.search(r'(\d+), (\d+)(?:, \d+)*, ?(?:_+|\?)', w.text)   # 3, 12, 48, ___
    if found and found[0] == '×' and line and start is None and len(said) == 1:
        shown = [int(x) for x in re.findall(r'\d+', line[0])]
        return all(b == a * found[1] for a, b in zip(shown, shown[1:])) and found[1] > 1 and w.says(Fraction(shown[-1] + found[1]))
    if not found or found[0] != '×' or start is None or found[1] < 2:
        return False
    n = found[1]
    slip, right = _run(start, max(len(said) + 1, 2), lambda v: v + n), _run(start, max(len(said) + 1, 2), lambda v: v * n)
    if len(said) == 1:   # `What is the 3rd number?`, `What comes next?`
        m = re.search(r'\b(?:(\d+)(?:st|nd|rd|th)|(second|third|fourth|fifth|sixth)) (?:number|term)', w.text)
        place = (int(m[1]) if m[1] else 2 + ['second', 'third', 'fourth', 'fifth', 'sixth'].index(m[2])) if m else 2 if re.search(r'next number|comes next', w.text) else 0
        return 2 <= place <= 12 and w.says(_run(start, place, lambda v: v + n)[-1]) and w.k != _run(start, place, lambda v: v * n)[-1]
    return (said == slip[1:] and slip != right) or (said == slip[:len(said)] and said != right[:len(said)])


def _given(w):
    """The one number of the table that is known: ('in', 7) or ('out', 36)."""
    text = re.sub(r'\b(?:output|out) ?= ?(?:the )?(?:input|in)\b[^.,;]*|\b(?:input|in) ?[×x*+] ?\d+ ?= ?(?:output|out)\b', ' ', w.text)
    inn = re.findall(r'\b(?:input|in)(?: number)?(?: is| was| of|:| =)? ?(\d+)|\b(?:put|puts) in ?(\d+)|(\d+) (?:goes|go|went) in\b', text)
    out = re.findall(r'\b(?:output|out)(?: number)?(?: is| was| of|:| =)? ?(\d+)|(\d+) (?:comes|come|came) out\b', text)
    inn, out = [int(max(m)) for m in inn], [int(max(m)) for m in out]
    return ('in', inn[0]) if len(inn) == 1 and not out else ('out', out[0]) if len(out) == 1 and not inn else None


@rule('input_output_swapped')
def _(w):
    found, given = _back(w), _hole(w) or _given(w)
    if not found or not given:
        return False
    (sign, n), (side, v) = found, given
    if sign == '÷':
        right, slip = (Fraction(v * n), Fraction(v, n)) if side == 'out' else (Fraction(v, n), Fraction(v * n))
        return w.k not in (n, v) and w.right in (None, right) and w.says(slip)
    if sign == '-':
        right, slip = (v + n, v - n) if side == 'out' else (v - n, v + n)
        return w.k not in (n, v) and w.right in (None, right) and w.says(Fraction(slip))
    if w.k in (n, v):   # × 3 and 9 in: a 3 can also be the rule, copied
        return False
    if side == 'out':
        return w.says(Fraction(v * n if sign == '×' else v + n)) and w.k != (Fraction(v, n) if sign == '×' else v - n)
    return w.says(Fraction(v, n) if sign == '×' else Fraction(v - n)) and w.k != (v * n if sign == '×' else v + n)


@rule('adds_where_it_multiplies')
def _(w):
    found, given = _rule(w), _given(w)
    if found and given and found[0] == '×':
        side, v = given
        slip, right = (v + found[1], v * found[1]) if side == 'in' else (v - found[1], Fraction(v, found[1]))
        return slip != right and slip >= 0 and w.says(Fraction(slip))
    # a table with whole lines in it: 2 → 6, 3 → 9, 5 → ?
    lines = [(int(a), int(b)) for a, b in re.findall(r'(\d+) ?(?:→|->|gives|becomes|turns into) ?(\d+)', w.text)]
    asked = re.findall(r'(\d+) ?(?:→|->|gives|becomes|turns into) ?(?:\?|_+|what)', w.text)
    if len(lines) < 1 or len(asked) != 1 or found and found[0] == '+':
        return False
    x, adds, times = int(asked[0]), {b - a for a, b in lines}, {Fraction(b, a) for a, b in lines if a}
    if len(times) != 1 or (len(lines) == 1 and not found):
        return False
    slips = {x + lines[-1][1] - lines[-1][0]} if len(adds) > 1 else {x + adds.pop()}
    return any(slip != x * min(times) and w.says(Fraction(slip)) for slip in slips)
