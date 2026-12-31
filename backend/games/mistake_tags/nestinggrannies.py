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
    if not found or found[0] != '×' or start is None or found[1] < 2:
        return False
    n = found[1]
    slip, right = _run(start, max(len(said) + 1, 2), lambda v: v + n), _run(start, max(len(said) + 1, 2), lambda v: v * n)
    if len(said) == 1:   # `What is the 3rd number?`, `What comes next?`
        m = re.search(r'\b(\d+)(?:st|nd|rd|th) (?:number|term)', w.text)
        place = int(m[1]) if m else 2 if re.search(r'next number|comes next', w.text) else 0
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
    found, given = _rule(w), _given(w)
    if not found or not given:
        return False
    (sign, n), (side, v) = found, given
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
