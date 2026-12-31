"""Burp Opera (5.NBT.A.1): a digit is ten times the place to its right and 1/10 of the place to its left."""
import re
from fractions import Fraction

from backend.games.mistakes import F, rule

_NUMBER = r'\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+|\d+|\.\d+'
_TENTH = Fraction(1, 10)


def _worth(digit, number, last=False):
    """What `digit` is worth in `number`, as text: ('4', '4,000') gives 4000. None when it is not in there, or twice and nobody says which."""
    number = number.replace(',', ''); whole = number.split('.')[0]; spots = [i for i, c in enumerate(number.replace('.', '')) if c == digit]
    if digit == '0' or not spots or (len(spots) > 1 and last is False): return None
    return int(digit) * Fraction(10) ** (len(whole) - 1 - (spots[last] if last is not False else spots[0]))


def _twins(w):
    """The same digit in two places, in the order the problem names them: (4000, 40). None when the problem is anything else."""
    text = re.sub(r'^\s*\d+[.)]\s+', '', w.raw.casefold())
    pairs = list(dict.fromkeys(re.findall(rf'\b(\d) in (?:the number )?({_NUMBER})(?!\d)', text)))   # the same digit named again counts once
    if len(pairs) == 2 and pairs[0][0] == pairs[1][0]:
        a, b = (_worth(d, n) for d, n in pairs); return (a, b) if a and b else None
    named, number = re.findall(r'\b(first|second|last) (\d)\b', text), re.findall(rf'\bin ({_NUMBER})(?!\d)', text)
    if len(named) == 2 and len(number) == 1 and named[0][1] == named[1][1] and named[0][0] != named[1][0] and number[0].count(named[0][1]) == 2:
        a, b = (_worth(d, number[0], 0 if which == 'first' else 1) for which, d in named); return a, b
    return None


def _times(w):
    """`how many times` one digit is worth the other: (4000, 40), the bigger one first."""
    q = _twins(w); return q if q and re.search(r'how many times|[_?]+ times', w.text) and q[0] > q[1] and w.right in (None, q[0] / q[1]) else None


def _claims_ten(w):
    """True or false: the 2 in 2,918 is worth 10 times as much as the 2 in 5,026. The two worths, when it says ten times."""
    q = _twins(w); return q if q and re.search(r'\btrue\b', w.text) and re.search(r'\b(?:10|ten) times\b', w.text) and not re.search(r"\bnot\b|n't\b", w.text) else None


def _said(w):
    """The one number in the child's answer, or None. `10 times` and `10x` are 10, `10 + 10` is nothing."""
    found = re.findall(rf'\d+/\d+|{_NUMBER}', w.kid); rest = re.sub(rf'\d+/\d+|{_NUMBER}', '', w.kid)
    return F(found[0].replace(',', '')) if len(found) == 1 and not re.search(r'[-+*×÷^%]|less|smaller|fewer', rest) else None


def _bare(w):
    """9 is how many times as much as 0.9? The two numbers, when they are the same single digit in two places."""
    m = re.search(rf'(?<![\d.])({_NUMBER}) is how many times (?:as (?:much|big|large) as |the value of )?({_NUMBER})(?![\d])', w.text)
    if not m or len({re.sub(r'[0,.]', '', n) for n in m.groups()}) != 1 or len(re.sub(r'[0,.]', '', m[1])) != 1: return None
    a, b = (F(n.replace(',', '')) for n in m.groups()); return (a, b) if a > b and w.right in (None, a / b) else None


@rule('stops_at_the_decimal_point')
def _(w): q = _times(w) or _bare(w); return bool(q) and q[0] == 10 * q[1] and q[1] < 1 <= q[0] and (_said(w) == 1 or bool(re.search(r'\b(?:same|equal)\b', w.words)) and _said(w) is None and not re.search(r"\bnot\b|n't", w.words))
@rule('always_ten_times')
def _(w):
    q, claim = _times(w) or _bare(w), _claims_ten(w)
    return bool(q) and q[0] >= 100 * q[1] and _said(w) == 10 or bool(claim) and claim[0] >= 100 * claim[1] and w.yes


def _tenth_of(w):
    """`1/10 of 0.6` or `one tenth of 3`, and nothing else to work with but the same number again: 3/5. None otherwise."""
    text = re.sub(r'^\s*\d+[.)]\s+', '', w.raw.casefold()); found = re.findall(rf'(?:\b1 ?/ ?10|\bone[- ]tenth|\ba tenth) of ({_NUMBER})(?![\d/]|[.,]\d| ?[x×*÷+-] ?\d)', text)
    if not found:   # a sticker is 1/10 as long as a ribbon of 0.9 m
        others = re.findall(_NUMBER, re.sub(r'1 ?/ ?10', '', text))
        if len(re.findall(r'(?:\b1 ?/ ?10|\bone[- ]tenth) as [a-z]+ as\b', text)) == 1 and len(others) == 1 and re.search(r'\bhow\b', text): found = others
    if len(found) != 1: return None
    x = F(found[0].replace(',', '')); others = re.findall(rf'{_NUMBER}', re.sub(r'1 ?/ ?10', '', text))
    return x if x and w.right in (None, x / 10) and all(F(n.replace(',', '')) == x for n in others) and not re.search(r'\bless\b|\bmore\b|\bleft\b|\brest\b|10 times', text) else None


# 1/10 of 0.2 = 0.1 can also be 1/10 itself, copied as a decimal, so there nothing is said (a_tenth_less)
# only near the decimal point: 1/10 of 500 = 5,000 says nothing about tenths and ones
@rule('tenths_seem_bigger')
def _(w):
    q, x = _twins(w), _tenth_of(w)
    if q: return q[1] == 10 * q[0] and q[0] < 1 and bool(re.search(r'what fraction|how much of|what part', w.text)) and w.right in (None, _TENTH) and _said(w) == 10
    return x is not None and x < 10 and _said(w) == 10 * x
@rule('a_tenth_less')
def _(w):
    back = re.search(rf'(?<![\d.])({_NUMBER}) is (?:1 ?/ ?10|one[- ]tenth) of (?:what|which)', w.text)   # 0.3 is 1/10 of what number? 0.4
    if back: b = F(back[1].replace(',', '')); return w.right in (None, 10 * b) and _said(w) == b + _TENTH != 10 * b and b != _TENTH
    x = _tenth_of(w); return x is not None and x > _TENTH and x != 2 * _TENTH and x - _TENTH != x / 10 and _said(w) == x - _TENTH
