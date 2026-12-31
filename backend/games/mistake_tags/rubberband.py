"""Rubber Band: is a table or a line proportional, and what do the points of its graph say. The rules work the pairs out again, they do not trust a bare yes or no."""
import re
from fractions import Fraction

from backend.games.mistakes import rule

_N = r'\d+(?:\.\d+|/\d+)?'
_ROW = rf'{_N}(?:(?:,| and|, and)? {_N})+'


def _numbers(text):
    return [Fraction(n) for n in re.findall(_N, text)]


def pairs(w):
    """[(x, y), ...] of the one table or line in the problem. None when there is none, or more than one."""
    rows = re.findall(rf'\b([a-z])(?: values)?(?: ?=| ?:| is| are)? ({_ROW})', w.text)
    if not rows:   # a table in words: "Hours worked: 2, 3, 5. Pay in dollars: 20, 30, 50." The first row is x
        named = re.findall(rf'\b[a-z][a-z ]*: \$?({_ROW})', w.text); rows = [('x', named[0]), ('y', named[1])] if len(named) == 2 else []
    if rows:
        if len(rows) != 2 or rows[0][0] == rows[1][0]:
            return None
        rows.sort()   # x before y, also when the table names y first
        one, two = (_numbers(r[1]) for r in rows)
        found = list(zip(one, two)) if len(one) == len(two) else None
    else:
        found = [(Fraction(a), Fraction(b)) for a, b in re.findall(rf'\( ?({_N}) ?, ?({_N}) ?\)', w.text)]
    return found if found and len(found) >= 2 and len({x for x, _ in found}) == len(found) else None


def _judged(w):
    """(the pairs, are they proportional, are they on one straight line, what the child says) for a proportional-or-not problem."""
    p = pairs(w)
    if not p or 'proportional' not in w.text or not (w.yes or w.no or re.search(r'\bproportional\b', w.words)):
        return None
    says = not (w.no or re.search(r"\bnot\b|n't\b|\bnon", w.words))
    straight = all((b[1] - a[1]) * (p[1][0] - p[0][0]) == (p[1][1] - p[0][1]) * (b[0] - a[0]) for a, b in zip(p, p[1:]))
    return p, all(y * p[0][0] == p[0][1] * x for x, y in p), straight, says


def _adding(words):
    return bool(re.search(rf'\bdifferences?\b|\b(?:add|adds|adding|plus)\b|\+ ?{_N}|\b{_N} (?:more|bigger|larger|higher)\b', words)) and not re.search(r'\btimes\b|\bmultipl|\bdivid|\bratio|[×*÷]|\beach time\b|\bgoes up\b', words)


@rule('any_straight_line')
def _(w):
    no = bool(re.match(r'\s*(?:no|not|false)\b', w.answer.casefold()))
    if no and w.yes and 'proportional' in w.text and not pairs(w):   # in words: crosses the y-axis at 5, $3 to start and $5 for each mile, every straight line
        return bool(re.search(r'\bstraight line\b[^?]*\b(?:crosses|hits|meets|starts)\b[^?]*\by-axis at [1-9]|\b(?:to start|start(?:ing|up)? fee|flat fee|just to get in)\b[^?]*\b(?:each|every|per)\b|\bevery (?:straight|line)|\bany straight line', w.text)) and not re.search(r"\bnot\b|n't\b", w.text)
    q = _judged(w)
    if not q:
        return False
    p, proportional, straight, says = q
    same = len({y - x for x, y in p}) == 1   # y is always so many more than x: a yes can come from adding too
    evenly = bool(re.search(r'\bstraight\b|\beven(?:ly)?\b|\bline\b|\bgo(?:es)? up\b|\beach time\b', w.words))
    return says and straight and not proportional and not _adding(w.words) and (evenly or not same)


@rule('same_amount_added_is_proportional')
def _(w):
    q = _judged(w)
    if not q:
        return False
    p, proportional, _, says = q
    # a bare "no" for y = 4x: the one who looks at the differences says it, the one who looks for a straight line would say yes
    if re.fullmatch(r'(?:no|nope|not proportional|it is not proportional)\.?', w.words.strip()): return proportional and len({y - x for x, y in p}) == len(p) >= 3
    if not _adding(w.words):
        return False
    same = {y - x for x, y in p}
    if says and not proportional:
        given = _numbers(re.sub(r'\b[xy]\b', ' ', w.words))
        return len(same) == 1 and all(abs(n) == abs(next(iter(same))) for n in given)
    return proportional and not says and len(same) > 1


def _units(text):
    """'1 pound costs $2.50' gives {1: 'pound', 2.5: 'dollar'}."""
    text = re.sub(r'\$ ?(\d+(?:\.\d+)?)', r'\1 dollar', text.casefold())
    text = re.sub(r'\bone\b', '1', text)
    return {Fraction(n): re.sub(r's$', '', word) for n, word in re.findall(rf'(?<![\d.,(])({_N}) ([a-z]+)', text)}


@rule('point_read_backwards')
def _(w):
    dots = [(Fraction(a), Fraction(b)) for a, b in re.findall(rf'\( ?({_N}) ?, ?({_N}) ?\)', w.text)]
    if len(dots) == 1 and re.search(r'\bwhat is y when x (?:=|is) 1\b', w.text) and dots[0][0] and dots[0][1]: return w.right == dots[0][1] / dots[0][0] != dots[0][0] / dots[0][1] and w.says(dots[0][0] / dots[0][1])
    told = re.search(rf'\bwith ([a-z]+) across and ([a-z]+) up\b.*\(1, ?({_N})\) means \$?({_N}) ([a-z]+) for \$?1 ([a-z]+)', w.text)   # true or false: (1, 3) means 3 pounds for 1 dollar
    if told: return told[3] == told[4] and told[5].rstrip('s') == told[1].rstrip('s') and told[6].rstrip('s') == told[2].rstrip('s') and w.yes and bool(re.match(r'\s*(?:false|no)\b', w.answer.casefold()))
    m = re.search(rf'\( ?1 ?, ?({_N}) ?\)', w.text)
    if not m or Fraction(m[1]) == 1:
        return False
    kid, right, r = _units(w.kid), _units(w.answer), Fraction(m[1])
    return r in kid and r in right and 1 in kid and 1 in right and right[1] != right[r] and kid[r] == right[1] and kid[1] == right[r]


@rule('keeps_the_total_for_one')
def _(w):
    dots = {(Fraction(a), Fraction(b)) for a, b in re.findall(rf'\( ?({_N}) ?, ?({_N}) ?\)', w.text)} - {(0, 0)}
    if len(dots) != 1 or not re.search(r'\bunit rate\b|\b(?:for|does|do|of|in|gets?|costs?) (?:just |only )?(?:1|one)\b|\bone [a-z]+ (?:cost|get|need|weigh)|\bper\b|\(1, ?(?:\?|_+|r)\)|\bx (?:is|=) 1\b', w.text):
        return False
    (a, b), = dots
    m = re.fullmatch(rf'(?:\(1, ?)?\$? ?({_N})\)?(?: ?[a-z]+)*(?: ?(?:per|for|/|each|in) ?[a-z0-9 ]*)?\.?', w.words.strip())
    right = re.search(_N, re.sub(r'\(1, ?', '(', w.answer))
    return bool(m) and a > 1 and Fraction(m[1]) == b and (not right or Fraction(right[0]) == b / a)
