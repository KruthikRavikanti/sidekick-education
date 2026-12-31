"""Stiff Upper Lip (7.NS.A.2): the sign of a product, and a negative number in front of a sum."""
import re
from fractions import Fraction

from backend.games.mistakes import F, rule

_U = r'\d+ \d+/\d+|\d+/\d+|\d+\.\d+|\d+'
_S = rf'(?:\( ?-? ?(?:{_U}) ?\)|- ?(?:{_U})|(?:{_U}))'


def _clean(text):
    text = re.sub(r'\btimes\b|\bmultiplied by\b|[*·]|(?<=[\d)]) ?x ?(?=[-(\d])', ' × ', text); text = re.sub(r'\bdivided by\b', ' ÷ ', text)
    return re.sub(r'\s+', ' ', re.sub(r'\bnegative (?=\d)', '-', text)).strip()


def _value(text):
    """`(-2 1/2)`, `- 3`, `0.5` as a number."""
    text = text.replace('(', '').replace(')', '').strip(); minus = text.startswith('-'); n = F(text.lstrip('- ').strip())
    return None if n is None else -n if minus else n


def _one(text):
    """The one number an answer is, with its sign: `x = -21`, `(-21)`, `-21 degrees`. Else None."""
    found = re.findall(rf'(?<![\d.])- ?(?:{_U})|(?:{_U})', text.replace('(', ' ').replace(')', ' '))
    return _value(found[0]) if len(found) == 1 else None


def _pair(w):
    """The one product or quotient of two numbers in the problem: (a, sign, b). None when there is more to do."""
    text = re.sub(r'^\s*\d+[.)]\s+', '', _clean(w.text)); signs = r'[×÷*]|\)\s*\(|\d\s*\('
    if not re.search(signs, text) and len(re.findall('[×÷]', _clean(w.check))) == 1: text = _clean(w.check).split('=')[0].strip()   # a story: the key's own working says what is multiplied
    text = re.sub(r'^(.*?) is (?:a )?(?:positive|negative)(?: number)?\b.*$', r'\1', re.sub(r'^true or false[?:.\s]*', '', text))
    found = re.findall(rf'(?<![\d.)(/] )(?<![\w.)(/])({_S}) ?([×÷]) ?({_S})(?! ?[×÷+*/(-]|\w)', text)
    if not found:
        found = [(a, '×', b) for a, b in re.findall(rf'(?<![\w.)])(\( ?-? ?(?:{_U}) ?\)|- ?(?:{_U})|(?:{_U}))(\( ?-? ?(?:{_U}) ?\))(?! ?[×÷+*/(-]|\w)', text)]
    if len(found) != 1 or len(re.findall(_U, text)) != 2:
        return None
    a, sign, b = _value(found[0][0]), found[0][1], _value(found[0][2])
    return (a, sign, b) if a and b else None


def _sign_asked(w):
    """'positive' or 'negative', when that is all the problem asks and all the child wrote."""
    m = re.fullmatch(r'(?:it is |it\'s )?(positive|negative)\.?', w.words); return m[1] if m and re.search(r'\bpositive or (?:a )?negative\b|\bnegative or (?:a )?positive\b', w.text) else None


@rule('negative_times_negative_is_negative')
def _(w):
    if _sign_asked(w): q = _pair(w); return bool(q) and q[0] < 0 and q[2] < 0 and _sign_asked(w) == 'negative'
    q, k = _pair(w), _one(w.kid)
    return bool(q) and k is not None and q[0] < 0 and q[2] < 0 and k == -(q[0] * q[2] if q[1] == '×' else q[0] / q[2])


@rule('one_minus_still_makes_plus')
def _(w):
    q, k = _pair(w), _one(w.kid)
    if _sign_asked(w): return bool(q) and q[0] * q[2] < 0 and _sign_asked(w) == 'positive'
    claim = re.search(r'\bis (?:a )?(positive|negative)\b', w.text)
    if q and claim and 'true' in w.text: return q[0] * q[2] < 0 and (w.yes if claim[1] == 'positive' else w.no)
    return bool(q) and k is not None and q[0] * q[2] < 0 and k == -(q[0] * q[2] if q[1] == '×' else q[0] / q[2])


def _parts(w):
    """`-2(3 - 5)`, `-3 × (6 + 9)`, `(8 - 6) ÷ (-2)` or `-3 × 2 1/2`: (what a part turns into, first part, second part, is it a mixed number)."""
    text = re.sub(r'^\s*\d+[.)]\s+', '', _clean(w.text)); inside = rf'\( ?(- ?)?({_U}) ?([+-]) ?(\( ?- ?(?:{_U}) ?\)|(?:{_U})) ?\)'; outside = rf'(\( ?- ?(?:{_U}) ?\)|- ?(?:{_U}))'
    front, back = re.search(rf'(?<![\w.)]){outside} ?×? ?{inside}(?! ?[×÷+*/(-]|\w)', text), re.search(rf'(?<![\w.)-]){inside} ?([×÷]) ?{outside}(?! ?[×÷+*/(-]|\w)', text)
    if bool(front) != bool(back):
        g = front.groups() if front else back.groups(); k, own = (_value(g[0]), g[1:5]) if front else (_value(g[5]), g[0:4]); share = bool(back) and g[4] == '÷'
        a, b = F(own[1]) * (-1 if own[0] else 1), _value(own[3]) * (-1 if own[2] == '-' else 1)
        return ((lambda v: v / k) if share else (lambda v: v * k)), a, b, False
    if '(' in re.sub(rf'\( ?- ?(?:{_U}) ?\)', '', text): return None
    q = _pair(w)
    if not q or q[1] != '×' or (q[0] < 0) == (q[2] < 0): return None
    minus, other = (q[0], q[2]) if q[0] < 0 else (q[2], q[0])
    if minus.denominator != 1 and other.denominator == 1: minus, other = -other, -minus   # 6 × -4 1/2 is -6 × 4 1/2
    if len(set(w.mixed)) != 1 or minus.denominator != 1 or other.denominator == 1: return None
    whole = Fraction(other.numerator // other.denominator); return (lambda v: v * minus), whole, other - whole, True


def _made(w):
    """What the child wrote, worked out: `-11`, or `-6 - 5`. Also the two parts, when they can be seen."""
    text = _clean(w.kid).split('=')[-1].strip(); n = _one(text)
    if n is not None: return n, None
    m = re.fullmatch(rf'({_S}) ?([+-]) ?({_S})', text)
    if not m: return None, None
    a, b = _value(m[1]), _value(m[3]) * (-1 if m[2] == '-' else 1); return a + b, (a, b)


@rule('loses_sign_when_distributing')
def _(w):
    q = _parts(w)
    if not q or q[3]: return False
    does, a, b, _m = q; made, two = _made(w); slip = does(a) - does(b)
    return made is not None and made == slip != does(a) + does(b) and made not in (does(a) + b, a + does(b), does(a), does(b)) and (two is None or two == (does(a), -does(b)))


@rule('minus_number_on_the_first_part_only')
def _(w):
    q = _parts(w)
    if not q: return False
    does, a, b, mixed = q; made, two = _made(w); slip = does(a) - b if mixed else does(a) + b     # -3 × 2 1/2 = -6 1/2
    return made is not None and made == slip != does(a) + does(b) and made not in (does(a) - does(b), -does(a) + b, does(a), -does(a) - does(b)) and (two is None or two == (does(a), b))
