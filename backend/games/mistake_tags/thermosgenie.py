"""Thermos Genie: fact families and dividing by finding the missing factor. The family is read from the problem, the facts from what the child wrote."""
import re

from backend.games.mistakes import F, rule


def _facts(text):
    """Every fact in a text: [(6, '×', 7, 42), ...]."""
    return [(int(a), '÷' if s in '÷/' else '×', int(b), int(c)) for a, s, b, c in re.findall(r'(?<![\d.])(\d+) ?([×x*÷/]) ?(\d+) ?= ?(\d+)(?!\d|\.\d)', text)]


def family(w):
    """(factor, factor, product) when the problem names one family, by a true fact or by its three numbers. Else None."""
    for a, sign, b, c in _facts(w.text):
        if sign == '×' and a * b == c or sign == '÷' and b * c == a:
            return (a, b, c) if sign == '×' else (b, c, a)
    if not re.search(r'famil|fact|related|equation', w.text):
        return None
    found = sorted({int(x) for x in re.findall(r'\d+', w.text)})
    return tuple(found) if len(found) == 3 and found[0] * found[1] == found[2] else None


def _given(w):
    """× or ÷ of the fact the problem starts with, not of the choices after it."""
    true = [sign for a, sign, b, c in _facts(w.text) if (a * b == c if sign == '×' else b * c == a)]; return true[0] if true else ''


def _wrote(w, slip):
    q = family(w); text = w.words
    letter = re.fullmatch(r'\(?([a-d])[.):]?', text.strip())
    if letter:   # the choice behind the letter, A: 5 ÷ 9 = 45
        found = dict(re.findall(r'(?:^|[\s(])([a-d])[.):] (.+?)(?=[\s(]+[a-d][.):] |$)', w.text)); text = found.get(letter[1], '') if len(found) > 1 else ''
    hole = re.search(r'(?<![\d.])(\d+) ?_+ ?(\d+) ?= ?(\d+)(?!\d|\.\d)', w.text)
    if hole and text.strip() in ('×', 'x', '*', '÷', '/'): text = f'{hole[1]} {text.strip()} {hole[2]} = {hole[3]}'   # 42 ___ 7 = 6: only the sign
    return bool(q) and min(q[:2]) > 1 and any(slip(q, fact) for fact in _facts(text))


def _undoes(w):
    """Which operation undoes × 6? The child says × 6."""
    asked = re.search(r'\bundoes ([×x*÷/]|multipl\w+|divi\w+)', w.text)
    if not asked: return False
    times = asked[1][0] in '×x*m'; same, other = (r'[×*]|\bx\b|multipl|times', r'[÷/]|divi') if times else (r'[÷/]|divi', r'[×*]|\bx\b|multipl|times')
    return bool(re.search(same, w.words)) and not re.search(other, w.words) and bool(re.search(other, w.answer.casefold()))


def _back(w):
    """She multiplied by 4. How does she get back? The child says multiply by 4 again (or divide, after a division)."""
    did = re.search(r'\b(multiplied|divided)\b[^.?]*? by (\d+)', w.text)
    if not did or not re.search(r'\bback\b|\bundo\b|\breverse\b|\bstart(?:ed)? with\b', w.text): return False
    same, other = ('multipl|times|×', 'divid|÷') if did[1] == 'multiplied' else ('divid|÷', 'multipl|times|×')
    return bool(re.search(same, w.words)) and not re.search(other, w.words) and bool(re.search(other, w.answer.casefold())) and set(re.findall(r'\d+', w.words)) <= {did[2]}


@rule('small_number_divided_first')
def _(w): return _wrote(w, lambda q, f: f[1] == '÷' and f[0] in q[:2] and f[3] in q[:2] and f[2] == q[2] or _given(w) != '÷' and f[1] == '÷' and f[3] == q[2] and f[0] in q[:2] and f[2] in q[:2])   # 9 ÷ 6 = 54 after 9 × 6 = 54: the child did change to ÷
@rule('same_math_to_go_back')
def _(w): return _back(w) or _undoes(w) or _wrote(w, lambda q, f: f[3] in q[:2] and f[1] == '×' and q[2] in (f[0], f[2]) and (f[0] in q[:2] or f[2] in q[:2]) or _given(w) == '÷' and f[1] == '÷' and f[3] == q[2] and f[0] in q[:2] and f[2] in q[:2])


def division(w):
    """(the whole amount, what it is divided by) for one division that comes out even, or None."""
    pairs = {(int(a), int(b)) for a, b in re.findall(r'(?<![\d./])(\d+) ?[÷/] ?(\d+)(?![\d./])', w.text)}
    if not pairs:
        pairs = {(int(b), int(a)) for a, b in re.findall(r'(?<![\d./])(\d+) ?[×x*] ?[?_]+ ?= ?(\d+)(?![\d./])', w.text)}
    if not pairs:
        q = w.two('÷'); pairs = {(int(q[0]), int(q[2]))} if q and q[0].isdigit() and q[2].isdigit() else set()
    if len(pairs) != 1:
        return None
    a, b = next(iter(pairs))
    return (a, b) if b > 1 and a % b == 0 and (w.right is None or w.right == F(a // b)) else None


@rule('division_unrelated_to_times')
def _(w): q = division(w); return bool(q) and w.k == q[1] != q[0] // q[1]
@rule('takes_away_once_to_divide')
def _(w): q = division(w); return bool(q) and w.k == q[0] - q[1] != q[0] // q[1]
