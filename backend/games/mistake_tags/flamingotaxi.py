"""Flamingo Taxi: one equation for a story of two steps, and checking an answer with an estimate. Every rule works the slip out from the numbers."""
import re
from fractions import Fraction

from backend.games.mistakes import rule

_SIGNS = {'x': '×', '*': '×', '·': '×', '/': '÷', '−': '-', '–': '-'}


def plain(text):
    """Lower case, one kind of each sign, 1,200 as 1200. The letter x is only a times sign between two numbers."""
    text = re.sub(r'(?<=\d),(?=\d{3}\b)', '', str(text).casefold())
    text = re.sub(r'(?<=\d) ?x ?(?=\d)', ' × ', text)
    return re.sub(r'[*·/−–]', lambda m: _SIGNS[m[0]], text)


def value(text):
    """What `4 × 6 - 5` comes to, times and divided by first. None when the text is anything else than whole numbers and signs."""
    text = text.strip()
    if not re.fullmatch(r'\d+(?: ?[-+×÷] ?\d+)*', text):
        return None
    parts = re.findall(r'\d+|[-+×÷]', text)
    terms = [Fraction(int(parts[0]))]
    for sign, number in zip(parts[1::2], parts[2::2]):
        number = Fraction(int(number))
        if sign == '×':
            terms[-1] *= number
        elif sign == '÷':
            if not number:
                return None
            terms[-1] /= number
        else:
            terms.append(number if sign == '+' else -number)
    return sum(terms)


def signs(text):
    return len(re.findall(r'[-+×÷]', text))


def key(w):
    """The equation of the answer key, when it has two steps or more: (its side with the signs)."""
    for text in (w.answer, w.check):
        for side in plain(text).split('='):
            if value(side) is not None and signs(side) > 1:
                return side.strip()
    return None


@rule('writes_only_the_first_step')
def _(w):
    whole, sides = key(w), [s.strip(' .') for s in plain(w.kid).split('=')]
    if not whole or len(sides) != 2:
        return False
    side, end = sides if signs(sides[0]) else sides[::-1]
    if signs(side) != 1 or value(side) is None or signs(end) or not re.fullmatch(r'\d+|[a-z]|[?_]+', end) or (end.isdigit() and int(end) != value(side)):
        return False
    tidy = lambda text: re.sub(r' ', '', text)
    a, sign, b = re.fullmatch(r'(\d+) ?([-+×÷]) ?(\d+)', side).groups()
    steps = {f'{a}{sign}{b}'} | ({f'{b}{sign}{a}'} if sign in '+×' else set())
    return any(re.search(rf'(?<!\d){re.escape(step)}(?!\d)', tidy(whole)) for step in steps)


@rule('runs_on_with_equals')
def _(w):
    chain = re.findall(r'\d+(?: ?[-+×÷] ?\d+)*(?: ?= ?\d+(?: ?[-+×÷] ?\d+)*){2,}', plain(w.text))   # true or false: 6 × 5 = 30 - 4 = 26 is written correctly
    judge = len(chain) == 1 and w.yes and bool(re.match(r'\s*(?:no|false)\b', w.answer, re.I)) and bool(re.search(r'\btrue\b|\bcorrect', w.text)) and not re.search(r"\bnot\b|n't\b", w.text)
    sides = [s.strip(' .') for s in (chain[0] if judge else plain(w.kid)).split('=')]
    if len(sides) < 2 or not (judge or key(w)):
        return False
    for left, right in zip(sides, sides[1:]):   # 4 × 6 = 24 - 5: the next step starts with the result of the last one
        first = re.match(r'(\d+) ?[-+×÷]', right)
        if signs(left) and first and value(left) == int(first[1]) and value(right) not in (None, value(left)):
            return True
    return False


def judged(w):
    """(the claimed answer, the real one) when a problem asks if an answer is reasonable. None when the problem does not say both."""
    text = plain(w.text)
    if not re.search(r'reasonable|make sense|makes sense|could (?:that|it|this) be right', text):
        return None
    packs = re.sub(r'(\d+) [a-z]+ (?:of|with) (\d+)', r'\1 × \2', text)
    packs = re.sub(r' (minus|take away|plus|and) (?=\d)', lambda m: ' + ' if m[1] in ('plus', 'and') else ' - ', packs)
    sums = [m[0] for m in re.finditer(r'\d+(?: ?[-+×÷] ?\d+)+', packs)]
    if len(sums) != 1:
        return None
    rest = re.findall(r'\d+', packs.replace(sums[0], ' ', 1))
    return (int(rest[0]), value(sums[0])) if len(rest) == 1 and value(sums[0]) else None


@rule('never_checks_the_answer')
def _(w):
    q = judged(w)
    return bool(q) and w.yes and abs(q[0] - q[1]) * 4 > q[1]


def beside(w):
    """(the exact answer, the easy number) when the problem gives both and asks if the answer makes sense: 503 next to 300 + 200 = 500."""
    text = plain(w.text); worked = [value(side) for side in plain(w.check).split('=')]
    if not re.search(r'reasonable|makes? sense|be right', text) or not re.search(r'estimat|guess|round', text) or len(worked) != 2 or None in worked or worked[0] != worked[1]:
        return None
    exact, sums = int(worked[0]), [m[0] for m in re.finditer(r'\d+(?: ?[-+×÷] ?\d+)+', text)]
    easy = {int(m[1]) for m in re.finditer(r'(?:estimat\w*|guess\w*|about|to)(?: (?:is|was|of|about|it is))* (\d+)(?! ?[-+×÷\d])', text)} | {int(value(s)) for s in sums if value(s) is not None and value(s) != exact and all(int(n) % 10 == 0 for n in re.findall(r'\d+', s))}
    near = {n for n in easy if n != exact and n % 10 == 0 and abs(n - exact) * 8 <= exact}
    return (exact, near.pop()) if len(near) == 1 and re.search(rf'(?<!\d){exact}(?!\d)', text) else None


@rule('answer_must_match_the_estimate')
def _(w):
    if beside(w) and w.no and re.match(r'\s*(?:yes|true)\b', w.answer, re.I) and not re.findall(r'\d', w.kid):   # both numbers are there to look at, so a bare No says they have to be the same
        return True
    q = judged(w)
    if not q or not w.no or q[0] != q[1]:
        return False
    said = re.findall(r'\d+', plain(w.kid))   # a bare No can also be a sum that went astray, so the child has to name the easy number
    return bool(said) and int(said[-1]) != q[1] and int(said[-1]) % 10 == 0 and abs(int(said[-1]) - q[1]) * 10 <= q[1]
