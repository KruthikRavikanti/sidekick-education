"""Too Many Igors (6.EE.A.1): what the small number of a power counts, and what it belongs to."""
import re
from fractions import Fraction

from backend.games.mistakes import F, rule

_UP = str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹', '0123456789')
_B = r'\d+/\d+|\d+\.\d+|\d+'


def _plain(text):
    """`3⁴`, `3 to the power of 4`, `3 cubed` as 3^4, and every times sign as *."""
    text = re.sub(r'[⁰¹²³⁴⁵⁶⁷⁸⁹]+', lambda m: '^' + m[0].translate(_UP), str(text).casefold()).replace('**', '^')
    text = re.sub(r' to the power (?:of )?(\d+)| (?:raised )?to the (\d+)(?:st|nd|rd|th)?(?: power)?\b', lambda m: '^' + (m[1] or m[2]), text)
    text = re.sub(r'(?<=[\d)]) ?squared\b', '^2', text); text = re.sub(r'(?<=[\d)]) ?cubed\b', '^3', text)
    text = re.sub(r'[×·]|\btimes\b|(?<=[\d)]) ?x ?(?=[\d(])', '*', text).replace('÷', '/')
    return re.sub(r'(?<=[\d*^+()/-]) +(?=[\d*^+()/-])', '', text)


def _power(w):
    """The problem is one power to work out: (base, exponent). None when more numbers are around it."""
    text = _plain(re.sub(r'^\s*\d+[.)]\s+', '', w.text)); found = re.findall(rf'(?<![\d.*+/(^-])\(?({_B})\)?\^\(?(\d+)\)?(?![\d*+/^(-]|\.\d)', text)
    if len(found) != 1 or len(re.findall(_B, text)) != 2: return None
    a, n = F(found[0][0]), int(found[0][1]); return (a, n) if a is not None and 2 <= n <= 12 else None


def _chain(w):
    """`5 x 5 x 5` in the problem, always the same number: (5, 3)."""
    text = _plain(re.sub(r'^\s*\d+[.)]\s+', '', w.text)); found = re.findall(r'(?<![\d*+/.^(-])(\d+(?:\*\d+)+)(?![\d*+/^(-]|\.\d)', text)
    if len(found) != 1 or '^' in text: return None
    each = found[0].split('*'); return (int(each[0]), len(each)) if len(set(each)) == 1 else None


def _said(text):
    """A power that the child wrote: (base, exponent)."""
    m = re.fullmatch(r'(?:.*=)?\s*\(?(\d+)\)?\^\(?(\d+)\)?\s*\.?', _plain(text).strip()); return (int(m[1]), int(m[2])) if m else None


@rule('exponent_as_times')
def _(w):
    q = _power(w); return bool(q) and q[0] * q[1] not in (q[0] ** (q[1] + 1), q[0] ** (q[1] - 1), q[1] ** 2 if q[0] == 2 else None) and w.says(q[0] * q[1])


@rule('counts_times_signs_not_numbers')
def _(w):
    q, line, kid = _power(w), _chain(w), _said(w.kid)
    row = re.search(r'(?<![\w*])([a-z]|\d+)((?:\*\1)+)(?![\w*])', _plain(w.text))
    if row and w.k is not None and re.search(r'\bfactor\b|\^ ?(?:_|\?)|\bexponent (?:is|=)|what is the exponent|missing exponent', _plain(w.text)):   # n x n x n x n = n^___
        n = row[2].count('*') + 1; return n > 2 and w.k == n - 1 and w.right in (None, n)
    long = re.fullmatch(r'(\d+)(?:\*(\d+))+', _plain(w.kid).strip(' .'))
    if q and long: return q[1] > 1 and _plain(w.kid).strip(' .').split('*') == [str(q[0])] * (q[1] + 1)   # 3^4 written as 3 x 3 x 3 x 3 x 3
    both = re.search(r'(\d+(?:\*\d+)+) ?= ?(\d+)\^(\d+)|(\d+)\^(\d+) ?= ?(\d+(?:\*\d+)+)', _plain(w.text))
    if both and w.yes and re.match(r'(?:no|false)\b', w.answer.casefold()):   # true or false: 8 x 8 x 8 = 8^2
        each, base, n = (both[1] or both[6]).split('*'), both[2] or both[4], int(both[3] or both[5])
        return set(each) == {base} and (len(each) == n + 1 if both[1] else len(each) in (n - 1, n + 1))
    if q and kid is None: return q[0] not in (0, 1) and q[0] ** (q[1] + 1) != q[0] * q[1] and w.says(q[0] ** (q[1] + 1))
    return bool(line and kid) and line[1] > 2 and kid == (line[0], line[1] - 1) and line[0] != line[1] - 1


def _work(text):
    """The value of `2+3^2*4`, with the usual order. Only digits, + - * / ^ and brackets."""
    text = re.sub(r'(?<=[\d)])(?=\()|(?<=\))(?=\d)', '*', text)
    if not re.fullmatch(r'[\d.+*/^()-]+', text) or len(re.findall(r'\^(\d+)', text)) > 4 or any(int(n) > 9 for n in re.findall(r'\^(\d+)', text)): return None
    try: return eval(re.sub(r'\d+\.\d+|\d+', lambda m: f"Fraction('{m[0]}')", text).replace('^', '**'), {'__builtins__': {}, 'Fraction': Fraction})   # nothing but numbers and signs gets here
    except (ArithmeticError, SyntaxError, TypeError, ValueError): return None


def _line(w):
    """The one expression with a power in the problem, as text."""
    text = _plain(re.sub(r'^\s*\d+[.)]\s+', '', w.text)); found = [m for m in re.findall(r'(?<![\w.])[\d(][\d.+*/^()-]*', text) if '^' in m]
    if len(found) != 1: return None
    line = found[0].rstrip('.+*/-'); return line if line.count('(') == line.count(')') else None


@rule('exponent_after_the_rest')
def _(w):
    line = _line(w)
    if not line or not re.search(r'[\d)][+*-](?:\d+(?:\.\d+)?|\([^()]*\))\^', line): return False
    right, early = _work(line), set()
    for m in re.finditer(r'(\d+(?:\.\d+)?)([+*-])(\d+(?:\.\d+)?)\^(\d+)', line):   # 2+3^2 done as (2+3)^2
        if m.start() and line[m.start() - 1] in '^.': continue
        early.add(_work(f'{line[:m.start()]}({m[1]}{m[2]}{m[3]})^{m[4]}{line[m.end():]}'))
    return right is not None and any(v is not None and v != right and w.says(v) for v in early) and (w.right is None or w.right == right)


@rule('power_on_each_part')
def _(w):
    line = _line(w)
    if not line: return False
    right, m = _work(line), re.search(r'\((\d+(?:\.\d+)?)([+-])(\d+(?:\.\d+)?)\)\^(\d+)', line)
    if not m or right is None or line.count('^') != 1: return False
    slip = _work(f'{line[:m.start()]}({m[1]}^{m[4]}{m[2]}{m[3]}^{m[4]}){line[m.end():]}'); half = _work(f'{line[:m.start()]}({m[1]}{m[2]}{m[3]}^{m[4]}){line[m.end():]}')
    twice = _work(f'{line[:m.start()]}(({m[1]}{m[2]}{m[3]})*{m[4]}){line[m.end():]}')     # (1 + 3)² as 4 × 2 is another mistake
    return slip is not None and slip not in (right, half, twice) and w.says(slip) and (w.right is None or w.right == right)
