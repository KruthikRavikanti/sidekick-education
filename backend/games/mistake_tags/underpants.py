"""Underpants First: brackets and what comes first. Every rule works the whole sum out, the right way and the way of the mistake."""
import re
from fractions import Fraction

from backend.games.mistakes import rule

_OPEN, _CLOSE = '([{', ')]}'
_SUM = re.compile(r'[(\[{\d][\d\s+\-×÷*/xX()\[\]{}]*[)\]}\d]')


def tokens(text):
    """'2 × [5 + 3]' as [2, '×', '(', 5, '+', 3, ')'], or None when it is no clean sum of whole numbers."""
    text = re.sub(r'(?<=[\d)\]}\s])[xX*](?=[\s\d(\[{])', '×', text).replace('/', '÷')
    if re.sub(r'\d+|[+\-×÷()\[\]{}\s]', '', text) or re.search(r'\d\s+\d', text):
        return None
    out = [int(t) if t.isdigit() else '(' if t in _OPEN else ')' if t in _CLOSE else t for t in re.findall(r'\d+|[+\-×÷()\[\]{}]', text)]
    depth, need = 0, True   # a number or an opening bracket must come next
    for t in out:
        if need and isinstance(t, int):
            need = False
        elif need and t == '(':
            depth += 1
        elif not need and t == ')' and depth:
            depth -= 1
        elif not need and t in ('+', '-', '×', '÷'):
            need = True
        else:
            return None
    return out if not need and not depth and any(t in ('+', '-', '×', '÷') for t in out if isinstance(t, str)) else None


def join(a, op, b):
    return None if a is None or b is None or (op == '÷' and not b) else a + b if op == '+' else a - b if op == '-' else a * b if op == '×' else a / b


def work(parts, times_first=True):
    """The value of a sum. times_first=False: inside every bracket simply from left to right."""
    def chunk(at):
        line = []
        while at < len(parts) and parts[at] != ')':
            if parts[at] == '(':
                value, at = chunk(at + 1)
                line.append(value)
            else:
                line.append(Fraction(parts[at]) if isinstance(parts[at], int) else parts[at])
            at += 1
        for signs in (('×', '÷'), ('+', '-')) if times_first else (('+', '-', '×', '÷'),):
            i = 1
            while i < len(line):
                if line[i] in signs:
                    line[i - 1:i + 2] = [join(line[i - 1], line[i], line[i + 1])]
                else:
                    i += 2
        return line[0], at
    return chunk(0)[0]


def bare(parts):
    return [t for t in parts if t not in ('(', ')')]


def asked(w):
    """The one sum with brackets that the problem asks for, or None."""
    found = [p for p in (tokens(run.strip()) for run in _SUM.findall(w.raw)) if p]
    return found[0] if len(found) == 1 and '(' in found[0] and not re.search(r'make|true|\bput\b|\binsert|\bplace\b|\badd (?:the )?(?:paren|brack)', w.text) else None


@rule('ignores_grouping')
def _(w):
    """As if the brackets were not there: from left to right, or times before plus. Silent when brackets first and then left to right gives the same."""
    two = [p for p in (tokens(run.strip()) for run in _SUM.findall(w.raw)) if p]
    if len(two) == 2 and re.search(r'\bthe same\b|\bequal\b', w.text) and '(' in two[0] and '(' not in two[1] and bare(two[0]) == two[1]: return w.yes and work(two[0]) != work(two[1])   # is 6 × (8 + 5) the same as 6 × 8 + 5? yes
    parts = asked(w)
    if not parts or w.k is None:
        return False
    right, plain = work(parts), bare(parts)
    return w.k != right and w.k in (work(plain), work(plain, False)) and w.k != work(parts, False) and w.right in (None, right)


@rule('starts_left_after_the_brackets')
def _(w):
    """Brackets first, and then from left to right without looking for times or dividing. Silent when leaving the brackets out gives the same."""
    parts = asked(w)
    if not parts or w.k is None:
        return False
    right, slip, plain = work(parts), work(parts, False), bare(parts)
    return w.k == slip != right and slip not in (work(plain), work(plain, False)) and w.right in (None, right)


@rule('brackets_change_nothing')
def _(w):
    """Put brackets in to make it true: the child's brackets sit where the sum is the same without them."""
    placed = '(' in w.answer and '(' in w.kid and '(' not in w.raw   # the key puts brackets into a sum that has none: that was the job, also when only the directions say so
    if not placed and not re.search(r'parenthes|bracket|grouping|make (?:it|this|the|each)\b.*\btrue|\btrue\b', w.text):
        return False
    mine, key = (tokens(re.split('=', text.replace('−', '-'))[0].strip()) for text in (w.kid, w.answer))
    if placed and mine and key and '=' not in w.raw:   # a story: the child has the same numbers and signs in the same order, and brackets that do nothing
        return bare(mine) == bare(key) and work(mine) == work(bare(mine)) != work(key)
    goal = [(tokens(a.strip()), int(b)) for a, b in re.findall(r'([(\[{\d][\d\s+\-×÷*/xX()\[\]{}]*[)\]}\d])\s*=\s*(\d+)(?![\d./])', w.raw)]
    goal = [(p, n) for p, n in goal if p]
    if len(goal) != 1:
        return False
    parts, size = goal[0]
    kid = tokens(re.split('=', w.kid.replace('−', '-'))[0].strip())
    if not kid or '(' not in kid:
        return False
    if bare(kid) != bare(parts):   # only the piece in brackets was written: (6 × 3)
        piece, line = bare(kid), bare(parts)
        spots = [i for i in range(len(line) - len(piece) + 1) if line[i:i + len(piece)] == piece]
        if '(' in parts or kid[0] != '(' or kid[-1] != ')' or len(spots) != 1 or len(piece) < 3 or isinstance(line[spots[0]], str):
            return False
        kid = line[:spots[0]] + kid + line[spots[0] + len(piece):]
    return work(kid) == work(parts) != size
