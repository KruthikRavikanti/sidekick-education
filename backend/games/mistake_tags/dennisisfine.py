"""Dennis Is Fine (7.NS.A.3): a start and a change that repeats, and if the size of an answer makes sense."""
import re
from fractions import Fraction

from backend.games.mistakes import F, rule

_N = r'-?\d+(?:\.\d+)?'
_DOWN = r'\b(?:goes down|go down|falls?|drops?|sinks?|dives?|descends?|loses?|spends?|cools?|moves? down|lowers?)\b'
_UP = r'\b(?:goes up|go up|rises?|climbs?|gains?|earns?|saves?|warms?(?: up)?|moves? up|pays? back|swims? up|adds?)\b'


def _plain(text): return re.sub(r'(?<=\d),(?=\d{3}\b)', '', text.replace('$', ''))
def _one(text):
    found = re.findall(_N, _plain(text)); return F(found[0]) if len(found) == 1 else None


def _story(w):
    """`It is at -40 and goes down 15, 3 more times`: (-40, -15, 3) when that gives the answer key's number, else None."""
    text = _plain(re.sub(r'^\s*\d+[.)]\s+', '', w.text)); right = _one(w.answer); down, up = re.findall(_DOWN, text), re.findall(_UP, text)
    if right is None or bool(down) == bool(up): return None
    first = re.search(_DOWN if down else _UP, text); after = text[first.end():]
    before = re.findall(rf'(?<![\w.]){_N}', text[:first.start()]); starts = {F(n) for n in before}
    amount = re.search(rf'(?<![\w.-])(\d+(?:\.\d+)?)', after)
    times = re.findall(r'\b(\d+) (?:more )?times\b|\bfor (\d+) (?:hours?|minutes?|seconds?|days?|weeks?|months?|years?|rounds?)\b', after)
    if len(starts) != 1 and not (len(starts) == 2 and max(starts) == -min(starts)) or not amount or len(times) != 1 or len(re.findall(_N, after)) != 2: return None
    change, n = F(amount[1]) * (-1 if down else 1), int(times[0][0] or times[0][1])
    fits = [s for s in starts if s + change * n == right]
    return (fits[0], change, n) if len(fits) == 1 and n > 1 and change else None


_M = r'\d+ \d+/\d+|\d+/\d+|\d+\.\d+|\d+'


def _in_any_words(w):
    """(start, change, times) of a story in other words ("fell 1.5 degrees every hour for 4 hours", "3 drinks for $2.25 each"): three different numbers of the
    problem that make the answer key's number or expression as start + times × change, in one way only."""
    text = re.sub(r'\b(two|three|four|five|six|seven|eight|nine|ten)\b', lambda m: {'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10'}[m[1]], _plain(w.text))
    if not re.search(r'\b(?:every|each|per|times|a (?:minute|second|hour|day|week|month|year))\b', text): return None
    spots = [(-F(m[2]) if m[1] else F(m[2]), m.start()) for m in re.finditer(rf'(?<![\w./])(-?)({_M})(?![\w./]*\d)', text)]
    if not 3 <= len(spots) <= 5: return None
    goal, said = _one(w.answer), re.findall(_M, _plain(w.answer)); found = set()
    for i, (start, _a) in enumerate(spots):
        for j, (change, _b) in enumerate(spots):
            for k, (times, _c) in enumerate(spots):
                if len({i, j, k}) < 3 or times.denominator > 1 or times < 2 or not change or not start: continue
                for sign in (1, -1):
                    if goal is not None and start + sign * change * times == goal: found.add((start, sign * change, times))
                    elif goal is None and len(said) == 3 and re.search(r'[+-]', w.answer) and re.search(r'[×x*·(]', w.answer) and sorted(F(x) for x in said) == sorted((abs(start), change, times)) and sign == (-1 if '-' in w.answer else 1): found.add((start, sign * change, times))
    return found


def _whole_product(w):
    """'(30 - 1 1/2) × 6' or '6(30 - 1.5)': (30, -1.5, 6)."""
    t = _plain(w.words).replace('*', '×').replace(' x ', ' × ')
    a = re.fullmatch(rf' *\((-?)({_M}) ?([+-]) ?({_M})\) ?×? ?({_M}) *', t); b = re.fullmatch(rf' *({_M}) ?×? ?\((-?)({_M}) ?([+-]) ?({_M})\) *', t)
    if a: minus, start, sign, change, times = a.groups()
    elif b: times, minus, start, sign, change = b.groups()
    else: return None
    return F(start) * (-1 if minus else 1), F(change) * (-1 if sign == '-' else 1), F(times)


@rule('start_goes_in_every_time')
def _(w):
    q = _story(w); k = _one(w.kid)
    if q: return k is not None and k == (q[0] + q[1]) * q[2] != q[0] + q[1] * q[2]
    ways = _in_any_words(w)
    if not ways: return False
    if _one(w.answer) is None: return _whole_product(w) in ways
    made = {(a + b) * n for a, b, n in ways}; k = -abs(k) if k is not None and re.match(r'\s*[-−]', w.kid) else k
    return k is not None and len(made) == 1 and k in made and k != _one(w.answer)


@rule('drops_a_negative_sign')
def _(w):
    q = _story(w); k = _one(w.kid)
    step = re.fullmatch(rf'\s*({_N}) ?([+-]) ?\(?({_N})\)?\s*', re.split('[=≈]', _plain(w.check))[0])   # one step: at -39, and 26 more down
    if not q and step and k is not None and len(re.findall(r'[a-z]{2,}', w.text)) > 4:
        a, b = F(step[1]), F(step[3]) * (1 if step[2] == '+' else -1); return (a < 0 or a + b < 0) and _one(w.answer) == a + b and k in ({b - a, -a - b} | ({a - b} if b < 0 else set())) - {a + b, a, b, -b}
    if not q or k is None: return False
    s, move = q[0], q[1] * q[2]; right = s + move
    lost = {-s + move, s - move} | ({-right} if right < 0 else set())      # one minus sign lost, at the start, in the change or at the end
    return any(v < 0 for v in (s, move)) and k in lost and k not in (right, (s + q[1]) * q[2], s + q[1])


def _sum(w):
    """The one product or quotient in the problem: (a, '×' or '÷', b)."""
    text = re.sub(r'\btimes\b|(?<=\d) ?[x*] ?(?=-?\d)', ' × ', _plain(w.text)); text = re.sub(r'\bdivided by\b', '÷', text)
    found = re.findall(rf'(?<![\w.])({_N}) *([×÷]) *\(?({_N})\)?', text)
    return (F(found[0][0]), found[0][1], F(found[0][2])) if len(found) == 1 and F(found[0][2]) else None


def _claim(w):
    """The value somebody claims for that product or quotient, or None."""
    text = _plain(w.text); found = re.search(rf'(?:is (?:about )?|= ?|equals )({_N})(?!\d|\.\d| *[×÷x*])', text) or re.search(rf'\bis (?:about )?({_N}) (?:a )?(?:reasonable|good|sensible)', text)
    return F(found[1]) if found and 'reasonable' in text or found and 'make sense' in text else None


def _true(q): return q[0] * q[2] if q[1] == '×' else q[0] / q[2]


@rule('accepts_unreasonable_sign_or_size')
def _(w):
    q, claim = _sum(w), _claim(w)
    if not q or claim is None or not w.yes or not re.match(r'no\b', w.answer.casefold()): return False
    real = _true(q); return bool(real) and (claim * real < 0 or not Fraction(1, 5) < claim / real < 5)


def _which_way(w):
    """`Is 7.2 ÷ 0.3 more or less than 7.2?` or `3/4 × 20 ___ 20`: does the child take the way of "times makes more, divided by makes less"? None when that is not asked."""
    t = re.sub(r'(?<=\d) ?[x*] ?(?=\d)', ' × ', _plain(w.text)); n = r'\d+(?:\.\d+)?(?:/\d+)?'
    m = re.findall(rf'(?<![\w./-])({n}) ?([×÷]) ?({n})(?![\w./]*\d)', t)
    if len(m) != 1: return None
    a, sign, b = F(m[0][0]), m[0][1], F(m[0][2]); rest = [F(x) for x in re.findall(rf'(?<![\w./]){n}', t.replace(f'{m[0][0]} {sign} {m[0][2]}', ' ', 1))]
    if not rest or len(set(rest)) != 1 or not b or not a: return None
    if not re.search(r'[_?○□]|\bmore\b.*\bless\b|\bless\b.*\bmore\b|(?:greater|bigger|larger).*(?:less|smaller)|(?:less|smaller).*(?:greater|bigger|larger)', t): return None
    c = rest[0]; small = b if c == a else a if sign == '×' and c == b else None
    if small is None or not 0 < small < 1: return None
    return (w.more and not w.less) if sign == '×' else (w.less and not w.more)


@rule('times_grows_divide_shrinks')
def _(w):
    told = re.search(r'(\d+(?:\.\d+)?) ([×÷]) (\d*\.\d+) is (less|more|smaller|greater|bigger) than (\d+(?:\.\d+)?)', re.sub(r'(?<=\d) ?[x*] ?(?=[\d.])', ' × ', w.text))   # "Ruby says 7 ÷ 0.5 is less than 7. Is Ruby right?"
    if told and F(told[1]) == F(told[5]) and 0 < F(told[3]) < 1 and re.search(r'\bright\b|\bcorrect\b|\btrue\b|\bagree', w.text): return (told[2] == '÷') == (told[4] in ('less', 'smaller')) and w.yes and re.match(r'(?:no|false)\b', w.answer.casefold()) is not None
    way = _which_way(w)
    if way is not None and not re.search(r'reasonable|make sense', w.text): return way
    q = _sum(w)
    if not q or not 0 < abs(q[2]) < 1 or abs(q[0]) < 1: return False
    real, claim = _true(q), _claim(w)
    if claim is not None:      # a good answer that is turned down because of its size
        size = r'too small|too little|too low|must be more|should be (?:more|bigger|larger|greater)|(?:bigger|more|larger|greater) than' if q[1] == '×' else r'too (?:big|large|much|high|many)|must be less|should be (?:less|smaller)|(?:less|smaller) than'
        return w.no and re.match(r'yes\b', w.answer.casefold()) is not None and Fraction(1, 2) < claim / real < 2 and bool(re.search(size, w.words))
    if not re.search(r'\babout\b|\bestimate\b|\broughly\b|\bguess\b', w.text): return False
    k = _one(w.kid)
    if k is None or not re.search(r'\d', w.answer): return False
    other = lambda a, b: a / b if q[1] == '×' else a * b                  # the other math, with the numbers as they are or rounded
    tops = {q[0], Fraction(round(q[0])), Fraction(round(q[0] / 10) * 10)}; lows = {q[2]} | ({Fraction(1, 2) * (1 if q[2] > 0 else -1)} if Fraction(35, 100) <= abs(q[2]) <= Fraction(65, 100) else set())
    made = {other(a, b) for a in tops if a for b in lows}; made |= {Fraction(int(v) + step) for v in made if abs(v) >= 1 for step in (0, 1 if v > 0 else -1)}
    return k in made and not Fraction(1, 2) < k / real < 2
