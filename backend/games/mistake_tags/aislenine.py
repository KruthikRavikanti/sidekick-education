"""The mistakes of Aisle Nine: like terms and brackets in linear expressions, such as 3x + 5 - x + 2 and 5 - 2(x + 3)."""
import re
from fractions import Fraction

from backend.games.mistakes import rule

_NUMBER = r'\d+(?:\.\d+|/\d+)?'
_TERM = rf'(?:{_NUMBER}\s?[*×]?\s?(?-i:[a-z])(?![a-z])|{_NUMBER}|(?<![a-z])[a-z](?![a-z]))'
_LINE = rf'-?\s?{_TERM}(?:\s?[+-]\s?{_TERM})*'


def _terms(text):
    """'3x + 5 - x' gives [(1, 3, 'x'), (1, 5, ''), (-1, 1, 'x')]. None when it is anything else."""
    text = str(text or '').strip().strip('.')
    if not re.fullmatch(_LINE, text):
        return None
    out = []
    for sign, body in re.findall(rf'([+-]?)\s?({_TERM})', text):
        number, letter = re.match(rf'({_NUMBER})?\s?[*×]?\s?([a-z])?$', body).groups()
        out.append((-1 if sign == '-' else 1, Fraction(number) if number else Fraction(1), letter or ''))
    return out if len({t[2] for t in out if t[2]}) <= 1 else None


def _sum(terms):
    return (sum(s * n for s, n, v in terms if v), sum(s * n for s, n, v in terms if not v)) if terms else None


_CLAIM = re.compile(rf'(?:\bequal to|\bthe same as|\bequivalent to|\bis|=)\s*({_LINE})\s*[.?]?\s*(?:true or false\??)?\s*$')


def _claim(w):
    """`True or false: 6 - 2(x + 5) is equal to 4x + 20.` answered "true" when it is false: the child agrees with 4x + 20."""
    m = _CLAIM.search(w.text) if re.match(r'(?:no|false|not)\b', w.answer.casefold()) else None
    return m if m and w.yes else None


def _kid(w):
    """What the child wrote (or said yes to), as (how many letters, plain number)."""
    claim = _claim(w)
    wrote = re.sub(r'(?<![\d/.])(\d+) (\d+)/(\d+)(?=\s?[a-z])', lambda m: f'{int(m[1]) * int(m[3]) + int(m[2])}/{m[3]}', re.sub(r'^[^=]*=\s*', '', w.words))   # 5 3/4 y
    return _sum(_terms(claim[1])) if claim else _sum(_terms(wrote))


def _said(w, *pairs):
    said, right = _kid(w), _sum(_terms(w.answer.casefold()))
    return said is not None and said in pairs and said != right


def _row(w):
    """The expression of like and unlike terms in the problem. No brackets, no equation."""
    claim = _claim(w)
    text = w.text[:claim.start()] if claim else w.text
    if re.search(r'[()=<>^²]', text):
        return None
    found = [_terms(m[0]) for m in re.finditer(_LINE, text)]
    found = [t for t in found if t and len(t) >= 3 and any(x[2] for x in t) and any(not x[2] for x in t)]
    return found[0] if len(found) == 1 else None


@rule('sign_stays_in_its_place')
def _(w):
    row = _row(w)
    if not row:
        return False
    made = []
    for first in (bool(row[0][2]), True):   # the kind that comes first in the problem goes first, or the letters do
        order = [t for t in row if bool(t[2]) == first] + [t for t in row if bool(t[2]) != first]
        made.append(_sum([(sign, n, v) for (sign, _, _), (_, n, v) in zip(row, order)]))
    return _said(w, *[m for m in made if m != _sum(row)])


@rule('combined_unlike_terms')
def _(w):
    row = _row(w)
    if not row:
        return False
    (a, b), last = _sum(row), [s * n for s, n, v in row if not v][-1]
    made = [(a + b, Fraction(0))] if b else []
    if sum(1 for t in row if not t[2]) > 1 and b != last:
        made.append((a + b - last, last))   # one number is pulled into the letters, the last one is left over
    return _said(w, *[m for m in made if m != (a, b)])


def _brackets(w):
    """`5 - 2(x + 3)` gives (5, -2, its terms) and `-2(3x - 4)` gives (0, -2, its terms)."""
    found = re.finditer(rf'(?:^|[a-z]{{2,}}|\.\s|[:,?"])\s*(?:(-?{_NUMBER})\s?([+-])\s?|(-)\s?)?({_NUMBER})?\s?[*×]?\s?\(([^()]+)\)(?!\s?[-+*/×÷=<>(\d]|\s?[a-z](?![a-z]))', re.sub(r'\s*=\s*[?_\s]*$', '', w.text))
    found = {m[0].strip(' :,?"'): m for m in found}.values()
    front = [m for m in found if m[1]]   # "3 snacks that cost (x + 2) dollars each ... 20 - 3(x + 2)": the whole expression counts
    m = front[0] if len(front) == 1 else next(iter(found)) if len(found) == 1 else None
    inside = _terms(m[5]) if m else None
    if not inside or len(inside) != 2 or bool(inside[0][2]) == bool(inside[1][2]):
        return None
    times = Fraction(m[4] or 1) * (-1 if '-' in (m[2], m[3]) else 1)
    return Fraction(m[1] or 0), times, inside


@rule('joins_before_the_brackets')
def _(w):
    q = _brackets(w)
    if not q or not q[0]:
        return False
    front, times, inside = q
    a, b = _sum(inside)
    joined = front + times
    again = re.fullmatch(rf'(-?\s?(?:{_NUMBER})?)\s?[*×]?\s?\(([^()]+)\)', w.words.strip())
    if again:   # left as 3(x + 3)
        head = again[1].replace(' ', '')
        return _sum(_terms(again[2])) == (a, b) and (Fraction(head) if re.search(r'\d', head) else Fraction(-1 if head else 1)) == joined
    return _said(w, (joined * a, joined * b)) and (joined * a, joined * b) != (times * a, front + times * b)


@rule('dropped_sign_when_distributing')
def _(w):
    q = _brackets(w)
    if not q or q[1] >= 0:
        return False
    front, times, inside = q
    first, second = ((times * s * n, v) for s, n, v in inside)
    a, b = Fraction(0), front
    for value, letter in (first, (-second[0], second[1])):   # the second product gets the opposite sign
        a, b = (a + value, b) if letter else (a, b + value)
    return _said(w, (a, b))
