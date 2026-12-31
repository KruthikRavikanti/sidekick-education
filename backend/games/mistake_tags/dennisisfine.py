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


@rule('start_goes_in_every_time')
def _(w):
    q = _story(w); k = _one(w.kid); return bool(q) and k is not None and k == (q[0] + q[1]) * q[2] != q[0] + q[1] * q[2]


@rule('drops_a_negative_sign')
def _(w):
    q = _story(w); k = _one(w.kid)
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


@rule('times_grows_divide_shrinks')
def _(w):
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
