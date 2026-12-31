"""Penthouse Truce: linear equations with x on both sides, and with a fraction or a decimal at the x. Every rule solves the equation the way the slip does."""
import re
from fractions import Fraction
from math import lcm

from backend.games.mistakes import rule

_NUM = r'\d+(?:\.\d+)?(?:/\d+)?'
_TERM = rf'(?:\(({_NUM})\) ?\*? ?([a-z])|({_NUM}) ?\*? ?([a-z])(?:/(\d+))?|([a-z])(?:/(\d+))?|({_NUM}))'


def _side(text):
    """'5x - 3' as (5, -3, 'x', how many x-terms). None when it is anything else."""
    text = text.strip()
    if not re.fullmatch(rf'-? ?{_TERM}(?: ?[+-] ?{_TERM})*'.replace('(?:\\(', '(?:\\('), text):
        return None
    a, b, letters, many = Fraction(0), Fraction(0), set(), 0
    for sign, in_brackets, l1, n2, l2, under2, l3, under3, plain in re.findall(rf'([+-]?) ?{_TERM}', text):
        way = -1 if sign == '-' else 1
        letter = l1 or l2 or l3
        if letter:
            a += way * Fraction(in_brackets or n2 or 1) / int(under2 or under3 or 1)
            letters.add(letter)
            many += 1
        else:
            b += way * Fraction(plain)
    return (a, b, letters, many) if len(letters) <= 1 else None


def equation(w):
    """`5x - 3 = 2x + 9` in the problem: (5, -3, 2, 9). None when there is none, two of them, two letters or several x-terms on one side."""
    found = []
    text = re.sub(r'(?<=\d),(?=\d{3}(?!\d))', '', w.text)
    for m in re.finditer(r'(?:(?<=^)|(?<=[ :"(]))([-\da-z(][-+*/().\da-z ]*?) ?= ?([-\da-z(][-+*/().\da-z ]*?)(?=\)?[.,;?!"]?(?:$|\s(?![-+*/=])|["]))', text):
        left, right = m[1], m[2]
        if left.startswith('(') and ')' not in left:   # the whole equation stands in brackets
            left = left[1:]
        while left and _side(left) is None and ' ' in left:   # "solve 5x - 3": words before the equation
            left = left.split(' ', 1)[1]
        rest, more = text[m.start(2):], None
        for end in sorted({k.end() for k in re.finditer(r'[\da-z)]', rest)}, reverse=True):   # the longest right side that can be read
            follows = rest[end:end + 2]
            if not re.match(r'[\da-z/(]|\.\d', follows) and _side(rest[:end]):
                more = _side(rest[:end])
                break
        one = _side(left)
        if one and more and len(one[2] | more[2]) == 1 and one[3] < 2 and more[3] < 2:
            found.append((one[0], one[1], more[0], more[1]))
    found = list(dict.fromkeys(found))
    return found[0] if len(found) == 1 else None


def said(w):
    """The number the child gives for x: '3', 'x = -3', '12/5', 'x = 2 2/5'."""
    m = re.fullmatch(r'(?:[a-z] ?= ?)?(-?) ?(?:(\d+) (\d+/\d+)|(\d+/\d+|\d*\.\d+|\d+))(?: ?m| meters)?\.?', w.words.strip())
    if not m:
        return None
    try:
        value = Fraction(m[2]) + Fraction(m[3]) if m[2] else Fraction(m[4])
    except ZeroDivisionError:
        return None
    return -value if m[1] else value


def _both(w):
    q = equation(w)
    return (*q, (q[3] - q[1]) / (q[0] - q[2])) if q and q[0] and q[2] and q[0] != q[2] else None


@rule('adds_the_variable_terms')
def _(w):
    q = _both(w)
    if not q or not q[0] + q[2]:
        return False
    a, b, c, d, right = q
    made = (d - b) / (a + c)   # the letters gathered on the left, or on the right
    return said(w) in {made, -made} - {right}


@rule('x_off_one_side_only')
def _(w):
    q = _both(w)
    if not q:
        return False
    a, b, c, d, right = q
    wrote, key = _side(w.words.replace('×', '*')) if re.search(r'[a-z]', w.words) and '=' not in w.words else None, _side(w.answer.casefold())   # "take 4x off both sides: ____ = 14", and that side is as it was
    if wrote and key and key[2]: return (wrote[0], wrote[1]) == ((a, b) if a > c else (c, d)) and (key[0], key[1]) == ((a - c, b) if a > c else (c - a, d))
    made = (d - b) / a if a > c else (b - d) / c   # the smaller x-term is gone from its own side, and nothing happened on the other
    return said(w) == made != right


def _part(w):
    """`(2/3)x + 1 = 5`: (2/3, 1, 5, right answer) when x stands on one side only and its number is not whole."""
    q = equation(w)
    if not q or bool(q[0]) == bool(q[2]):
        return None
    a, b, t = (q[0], q[1], q[3]) if q[0] else (q[2], q[3], q[1])
    return (a, b, t, (t - b) / a) if a.denominator > 1 else None


@rule('clears_some_terms')
def _(w):
    q = _part(w)
    if not q or not q[1]:
        return False
    a, b, t, right = q
    m = lcm(a.denominator, b.denominator, t.denominator)
    made = {(m * t - b) / (m * a), (t - m * b) / (m * a)} - {right, (t - b) / a.numerator, (t - b) * a.denominator}
    return said(w) in made


@rule('undoes_half_of_the_fraction')
def _(w):
    q = _part(w)
    if not q:
        return False
    a, b, t, right = q
    if abs(a.numerator) < 2 or (re.search(r'\d\.\d+ ?\*? ?[a-z]', w.text) and a.denominator in (10, 100)):   # 0.3x: ÷ 3 can also be a lost decimal point
        return False
    return said(w) in {(t - b) * a.denominator * (1 if a > 0 else -1), (t - b) / a.numerator} - {right}
