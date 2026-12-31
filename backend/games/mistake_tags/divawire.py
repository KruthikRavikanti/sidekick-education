"""Rules for Diva on a Wire (8.EE.C.8): two linear equations, and what a child gives as their solution. Each works from the equations in the problem."""
import re
from fractions import Fraction

from backend.games.mistakes import F, rule

_N = r'(?:\d+/\d+|\d*\.\d+|\d+)'
_TERM = rf'(?:\(?{_N}\)?\s*\*?\s*[xy](?![a-z])|(?<![a-z])[xy](?![a-z])|{_N}(?![\d/]|\.\d|\s*\(|\s*[xy](?![a-z])))'
_SIDE = rf'-?\s*{_TERM}(?:\s*[+-]\s*{_TERM})*'
_EQUATION = re.compile(rf'(?<![\w./]){_SIDE}\s*=\s*{_SIDE}(?![\d/])')
_SIGNED = rf'-?\s*{_N}'
_PAIR = re.compile(rf'\(\s*({_SIGNED})\s*[,;]\s*({_SIGNED})\s*\)')


_TIGHT = re.compile(_EQUATION.pattern.replace(r'|\s*[xy](?![a-z])))', r'|[xy](?![a-z])))').replace(r'\)?\s*\*?\s*[xy]', r'\)?\*?[xy]'))   # two equations under each other: x + y = 10 x - y = 4


def _letters(w):
    """`a + c = 8 and 5a + 3c = 34` talks about a and c: they are x and y here, in the order of the alphabet."""
    if re.search(r'(?<![a-z])[xy](?![a-z])', w.text): return w.text, w.words, w.answer.casefold()
    found = sorted(set(re.findall(r'(?:[+=]\s?|\d)([a-z])(?![a-z])', w.text)))
    if len(found) != 2: return w.text, w.words, w.answer.casefold()
    swap = lambda text: re.sub(rf'(?<![a-z])[{found[0]}{found[1]}](?![a-z])', lambda m: 'xy'[found.index(m[0])], text)
    return tuple(swap(text) for text in (w.text, w.words, w.answer.casefold()))


def _value(text): return F(text.replace(' ', '')) if not text.strip().startswith('-') else -F(text.replace(' ', '')[1:])


def _side(text):
    """`-2x + 3` as (what x counts, what y counts, the number alone)."""
    total = [Fraction(0)] * 3
    for sign, count, letter in re.findall(rf'([+-]?)\s*\(?({_N})?\)?\s*\*?\s*([xy])?', text):
        if count or letter:
            total['xy'.index(letter) if letter else 2] += (F(count) if count else 1) * (-1 if sign == '-' else 1)
    return total


def _system(w):
    """The two equations as (a, b, c) for ax + by = c, or None when the problem does not show exactly two."""
    text = _letters(w)[0]
    found = _lines(_TIGHT, text)
    if len(found) != 2: found = _lines(_EQUATION, text)
    return found if len(found) == 2 else None


def _lines(pattern, whole):
    found = []
    for text in pattern.findall(whole):
        left, right = (_side(part) for part in text.split('='))
        line = (left[0] - right[0], left[1] - right[1], right[2] - left[2])
        if line[0] or line[1]: found.append(line)
    return found


def _solution(pair):
    (a, b, c), (d, e, f) = pair
    det = a * e - b * d
    return ((c * e - b * f) / det, (a * f - c * d) / det) if det else None


def _pairs(w):
    """The points the child wrote: (3, 2), or x = 3 and y = 2, or just 3, 2."""
    text = _letters(w)[1]
    asked = _PAIR.findall(w.text)
    if w.yes and len(asked) == 1 and re.match(r'(?:no|false|not)\b', w.answer.casefold()): return [(_value(asked[0][0]), _value(asked[0][1]))]   # Is (2, 6) the solution? yes
    points = [(_value(a), _value(b)) for a, b in _PAIR.findall(text)]
    if points: return points
    x, y = re.findall(rf'\bx\s*(?:=|is)\s*({_SIGNED})(?![\d/xy])', text), re.findall(rf'\by\s*(?:=|is)\s*({_SIGNED})(?![\d/xy])', text)
    if len(x) == 1 and len(y) == 1: return [(_value(x[0]), _value(y[0]))]
    bare = re.fullmatch(rf'\s*({_SIGNED})\s*(?:,|and)\s*({_SIGNED})\s*', text)
    return [(_value(bare[1]), _value(bare[2]))] if bare else []


def _read(w):
    """(the two equations, their solution). None when the answer key says something else than the equations do."""
    pair = _system(w)
    if not pair: return None
    solution, key = _solution(pair), [(_value(a), _value(b)) for a, b in _PAIR.findall(w.answer)]
    if not key:
        x, y = (re.findall(rf'\b{v}\s*=\s*({_SIGNED})(?![\d/xy])', _letters(w)[2]) for v in 'xy')
        key = [(_value(x[0]), _value(y[0]))] if len(x) == len(y) == 1 else []
    if key and (len(key) != 1 or not solution or any(abs(a - b) > Fraction(1, 2) for a, b in zip(key[0], solution))): return None
    return pair, solution


def _fits(line, point): return line[0] * point[0] + line[1] * point[1] == line[2]


@rule('reads_y_before_x')
def _(w):
    got, said = _read(w), _pairs(w)
    return bool(got and got[1]) and got[1][0] != got[1][1] and said == [(got[1][1], got[1][0])]


@rule('solution_on_the_axis')
def _(w):
    got = _read(w)
    if not got:   # the spots on the axis are named in the problem: "one line meets the x-axis at (1, 0)"
        if re.search(r'\bsolution\b.*\b(?:meets?|cross(?:es)?|hits?|touch(?:es)?) the x-axis', w.text) and not _PAIR.search(w.text): return w.yes and bool(re.match(r'(?:no|false)\b', w.answer.casefold()))   # Is the solution where each line meets the x-axis? yes
        named, said, key = [(_value(a), _value(b)) for a, b in _PAIR.findall(w.text)], _pairs(w), _PAIR.findall(w.answer)
        axis = [p for p in named if p[1] == 0]
        return 'axis' in w.text and bool(axis) and len(key) == 1 and _value(key[0][1]) != 0 and len(said) > 0 and all(p in axis for p in said)
    if got[1] and got[1][1] == 0: return False
    zeros = {line[2] / line[0] for line in got[0] if line[0]}
    said = _pairs(w)
    if said: return all(y == 0 and x in zeros for x, y in said)
    # "x = -1 and x = 5": both spots where a line meets the x-axis
    found = {_value(v) for v in re.findall(rf'\bx\s*=\s*({_SIGNED})(?![\d/xy])', w.words)}
    return len(zeros) == 2 and found == zeros


@rule('stops_after_one_value')
def _(w):
    got = _read(w)
    if not got or not got[1] or _pairs(w): return False
    if re.search(r'\b(?:what is|what does|find|value of|solve for|only)\s+(?:just\s+)?(?:the\s+value\s+of\s+)?[xy]\b(?!\s*(?:and|,|=))|coordinate', w.text): return False
    if w.answer and len(re.findall(_N, w.answer)) < 2: return False
    found = [_value(v) for v in re.findall(_SIGNED, re.sub(r'\bso\b.*?=', '=', w.words))]
    if len(found) != 1: return False
    letter = re.search(r'\b([xy])\s*(?:=|is)', w.words)
    return found[0] in (got[1] if not letter else (got[1]['xy'.index(letter[1])],))


@rule('works_in_one_equation')
def _(w):
    got, said = _read(w), _pairs(w)
    if not got or not got[1] or len(said) != 1 or said[0] == (got[1][1], got[1][0]): return False
    return _fits(got[0][0], said[0]) != _fits(got[0][1], said[0])
