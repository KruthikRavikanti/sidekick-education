"""Hippo Sleepover: ten times as much one place to the left, and 700 ÷ 70 = 10. All numbers come from the problem itself."""
import re
from fractions import Fraction

from backend.games.mistakes import rule

_N = r'(\d{1,3}(?:,\d{3})+|\d+)(?![\d/]|[.,]\d)'
_TIMES = r'(?:10|ten) times (?:as (?:much|many|great|large|big|heavy|long) as|greater than|larger than|bigger than|more than|the value of)'
_ASKED = r'(?:what(?: number)?|which(?: number)?|_+|\?)'


def _int(text): return int(text.replace(',', ''))


def _text(w): return re.sub(r'^\s*\d+[.)]\s+', '', w.text)


def _child(w):
    """The one number the child wrote, also inside words such as `4,500 more`."""
    found = re.findall(r'\d[\d,]*(?:\.\d+)?', w.kid)
    return None if len(found) != 1 or '.' in found[0] or '/' in w.kid else _int(found[0].rstrip(','))


def ten_of(w):
    """(right, turned round) for a number that is ten times or a tenth of one in the problem. Else None."""
    text = _text(w)
    for pattern, bigger in ((rf'\b{_N} is (?:exactly )?{_TIMES} {_ASKED}', False), (rf'{_ASKED} is {_TIMES} (?:the number )?{_N}', True), (rf'{_ASKED} is (?:1/10|one tenth|one-tenth) (?:of|as much as) {_N}', False)):
        found = re.findall(pattern, text)
        if len(found) == 1:
            n = _int(found[0])
            if n % 10: return (n * 10, None) if bigger else None
            return (n * 10, n // 10) if bigger else (n // 10, n * 10)
    gap = re.search(rf'^\D*{_N} ?= ?10 ?[×x*] ?(?:\?|_+)', text) or re.search(rf'^\D*10 ?[×x*] ?(?:\?|_+) ?= ?{_N}', text)
    if gap and _int(gap[1]) % 10 == 0: return _int(gap[1]) // 10, _int(gap[1]) * 10
    told = re.findall(rf'{_N}(?: [a-z]+){{0,3}}[.,;] (?:and )?(?:that|this|it|which) is {_TIMES}\b([^\d]*)$', re.sub(r'\bas an? \d (?:that|which)\b', 'as one that', text))   # a truck holds 2,000. That is 10 times as many as a crate holds
    if len(told) == 1 and _int(told[0][0]) % 10 == 0 and re.search(r'_|\?|\bhow (?:many|much)\b', told[0][1]):
        n = _int(told[0][0]); return n // 10, n * 10
    return None


def how_many_times(w):
    """(the bigger, the smaller) when the problem asks how many times as much one place value is as the other."""
    text = _text(w)
    if not re.search(r'\bhow many times\b', text): return None
    pair = re.search(rf'\bthe (\d) in {_N}.*\bthe \1 in {_N}', text)
    values = [_int(pair[2]), _int(pair[3])] if pair else [_int(x) for x in re.findall(_N, text)]
    if len(values) != 2: return None
    a, b = max(values), min(values)
    return (a, b) if b and a > b and a % b == 0 and str(a).strip('0') == str(b).strip('0') else None


def whole_division(w):
    """(a, b) for a ÷ b in whole numbers with zeros at the end of both, from the problem or its answer key."""
    text = _text(w); found = re.search(rf'{_N} ?(?:÷|/) ?{_N}', re.sub(r'(\d) / (\d)', r'\1÷\2', text)) or re.search(rf'quotient of {_N} and {_N}', text) or re.search(rf'\bdivide {_N} by {_N}', text)
    if found: a, b = _int(found[1]), _int(found[2])
    else:
        gap = re.search(rf'^\D*{_N} ?[×x*] ?(?:\?|_+) ?= ?{_N}\D*$', text) or re.search(rf'^\D*(?:\?|_+) ?[×x*] ?{_N} ?= ?{_N}\D*$', text)   # 40 × ? = 4,000 is 4,000 ÷ 40
        many = gap or re.search(r"\bhow many (\d[\d,]*)'?s\b.*?\b(?:in|make|equal)\b\D*(\d[\d,]*\d)", text)
        if not many: return None
        a, b = _int(many[2]), _int(many[1])
    return (a, b) if b and a > b and a % 10 == 0 and b % 10 == 0 and a % b == 0 else None


def _wrong(w, n): return n is not None and _child(w) == n and w.right != n


@rule('adds_instead_of_ten_times')
def _(w): q = how_many_times(w); return bool(q) and _wrong(w, q[0] - q[1])
@rule('ten_times_from_the_wrong_side')
def _(w): q = ten_of(w); return bool(q) and q[1] is not None and _wrong(w, q[1])
@rule('quotient_keeps_a_zero_too_many')
def _(w): q = whole_division(w); return bool(q) and _wrong(w, q[0] // q[1] * 10)
@rule('crosses_out_every_zero')
def _(w):
    q = whole_division(w) or how_many_times(w)   # how many times as many is 3,000 as 300 is 3,000 ÷ 300
    if not q: return False
    front = Fraction(int(str(q[0]).rstrip('0')), int(str(q[1]).rstrip('0')))
    return front.denominator == 1 and front != Fraction(*q) and _wrong(w, front.numerator)
