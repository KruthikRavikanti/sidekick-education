"""Gerald Is Rising: putting a number into an expression, and what one term is. Read from the expression in the problem."""
import ast
import re
from fractions import Fraction

from backend.games.mistakes import rule

_UP = {'⁰': '^0', '¹': '^1', '²': '^2', '³': '^3', '⁴': '^4', '⁵': '^5'}


def _plain(text):
    text = text.casefold()
    for up, flat in _UP.items(): text = text.replace(up, flat)
    return re.sub(r'(\d)\s*x\s*(?=\d)', r'\1*', text.replace('·', '*').replace('×', '*').replace('÷', '/'))


def _pieces(text, letters):
    """The bits of the text that can be math: whole words cut the text apart."""
    text = re.sub(r"(?<![\da-z^])[a-z']{2,}", '|', _plain(text))
    if 'a' not in letters: text = re.sub(r'(?<![\w^*/+(-])a(?![\w^*/+)-])', '|', text)
    return [p.strip(' .:;') for p in re.split(r"[|,?!\"]|\. |\.$", text) if p.strip(' .:;')]


def _values(w):
    """x = 4, y = 3 in the problem: {'x': 4, 'y': 3}."""
    return {a: Fraction(v) for a, v in re.findall(r'(?<![\w^*/+-])([a-z]) ?(?:=|is) ?(-?\d+(?:\.\d+)?)(?![\w^*/+(]| ?[*/+-])', _plain(w.raw))}


def _work_out(text, values, power=None, glue=False):
    """What an expression is worth. power: 'times' reads ^ as times. glue: 3x with x = 4 is 34. None when it is no plain expression."""
    if not re.fullmatch(r'[\d.a-z^*/+() -]+', text): return None
    if glue: text = re.sub(r'(\d+)([a-z])(?![\^\w(])', lambda m: m[1] + str(values.get(m[2], '?')), text)
    text = re.sub(r'(?<=[\da-z)]) ?(?=[a-z(])', '*', re.sub(r'\s+', '', text)); text = re.sub(r'(?<=[a-z)])(?=\d)', '*', text)
    text = re.sub(r'[a-z]', lambda m: f'({values[m[0]]})' if m[0] in values else '?', text).replace('^', '*' if power == 'times' else '**')
    if '?' in text: return None
    try: tree = ast.parse(text, mode='eval').body
    except (SyntaxError, ValueError): return None

    def run(n):
        if isinstance(n, ast.Constant): return Fraction(str(n.value))
        if isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.USub): return -run(n.operand)
        if not isinstance(n, ast.BinOp): raise ValueError
        a, b = run(n.left), run(n.right)
        if isinstance(n.op, ast.Pow):
            if b.denominator != 1 or not 0 <= b <= 6: raise ValueError
            return a ** int(b)
        return {ast.Add: lambda: a + b, ast.Sub: lambda: a - b, ast.Mult: lambda: a * b, ast.Div: lambda: a / b}[type(n.op)]()
    try: return run(tree)
    except (ValueError, KeyError, ZeroDivisionError, TypeError): return None


def _expression(w):
    """The one expression of the problem that is worth the right answer, and its values: ('3x + 2', {'x': 4})."""
    values = _values(w)
    if not values or w.right is None: return None
    found = {side.strip() for piece in _pieces(w.raw, values) for side in piece.split('=')[-1:] if re.search(rf"[{''.join(values)}]", side) and not re.fullmatch(r' *[a-z] *', side)}
    found = {e for e in found if _work_out(e, values) == w.right}
    return (found.pop(), values) if len(found) == 1 else None


@rule('reads_3x_as_digits')
def _(w):
    q = _expression(w)
    return bool(q) and all(v.denominator == 1 and v >= 0 for v in q[1].values()) and bool(re.search(r'\d[a-z](?![\^\w(])', q[0])) and w.says(_work_out(q[0], q[1], glue=True))


@rule('power_read_as_times')
def _(w):
    q = _expression(w)
    return bool(q) and '^' in q[0] and w.says(_work_out(q[0], q[1], power='times'))


@rule('coefficient_called_term')
def _(w):
    asked = re.search(r'\b(?:the|is|does|call) (?:the )?(\d+)(?: in\b| called| for\b|\?)', w.text) or re.search(r'\bthe (\d+) in\b', w.text)
    return bool(asked) and 'coefficient' in w.answer.casefold() and bool(re.fullmatch(r"(?:it(?:'s| is) |the |a )*(?:\d+ is )?(?:a )?terms?\.?", w.words.strip()))


@rule('every_symbol_is_a_term')
def _(w):
    if not re.search(r'how many terms|(?:count|number of)(?: the)? terms', w.text): return False
    said = re.findall(r'\d+', w.answer); right = w.right if w.right is not None else int(said[0]) if len(said) == 1 else None
    for piece in _pieces(w.raw, 'a'):
        if not re.search(r'[a-z]', piece) or not re.search(r'[+-]', piece) or not re.fullmatch(r'[\da-z^*+ .-]+', piece): continue
        flat = re.sub(r'\^\d+', '', piece); terms = [t for t in re.split(r'[+-]', flat) if t.strip()]
        if len(terms) == right: return w.says(Fraction(len(re.findall(r'\d+(?:\.\d+)?|[a-z]', flat))))
    return False
