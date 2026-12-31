"""Quackworks (5.NBT.A.2): powers of ten. The exponent as a number to multiply by, and products that lose the zeros one number has itself."""
import re

from backend.games.mistakes import F, rule

_UP = str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹', '0123456789')
_NUMBER = r'\d{1,3}(?:,\d{3})+|\d+\.\d+|\d+'


def _said(w):
    """The one number the child wrote, with its thousands commas taken out: ('3.20', 16/5). (None, None) when there is no single number."""
    found = re.findall(_NUMBER, w.kid)
    if len(found) != 1 or re.search(r'[\^×*/⁰¹²³⁴⁵⁶⁷⁸⁹]|\d x \d', w.kid): return None, None
    text = found[0].replace(',', ''); return text, F(text)


def _right(w):
    found = re.findall(_NUMBER, w.answer); return F(found[0].replace(',', '')) if len(found) == 1 else None


def _power(w):
    """`6 × 10³`, `10^4` or `10 to the power of 5`, alone in the problem: (6, 3). None when the problem holds anything else."""
    text = re.sub(r'(?<=\d)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)', lambda m: '^' + m[1].translate(_UP), w.raw.casefold())
    text = re.sub(r'\bto the (\d+)(?:st|nd|rd|th) power\b|\bto the power (?:of )?(\d+)\b', lambda m: '^' + (m[1] or m[2]), text)
    found = re.findall(r'(?:(\d+(?:\.\d+)?) ?[x×*] ?)?\b10 ?\^ ?\{?(\d+)\}?', text)
    rest = re.sub(r'(?:(\d+(?:\.\d+)?) ?[x×*] ?)?\b10 ?\^ ?\{?(\d+)\}?', '', re.sub(r'^\s*\d+[.)]\s+', '', text))
    if len(found) != 1 or re.search(r'\d|÷|/|[x×*]\s*$|how many (?:zeros|times)|exponent of|base', rest): return None
    a, p = F(found[0][0] or '1'), int(found[0][1]); return (a, p) if 2 <= p <= 9 and a else None


@rule('reads_the_power_as_ten')
def _(w): q, k = _power(w), _said(w)[1]; return bool(q) and _right(w) in (None, q[0] * 10 ** q[1]) and k == q[0] * 10
@rule('exponent_times_ten')
def _(w): q, k = _power(w), _said(w)[1]; return bool(q) and _right(w) in (None, q[0] * 10 ** q[1]) and k == q[0] * 10 * q[1]


def _product(w):
    """`47 × 1,000` in the problem or in the answer key: ('47', 1000), the power of ten last. None when it is anything else."""
    for text in (w.raw.casefold(), re.split('[=≈]', w.check)[0]):
        found = re.findall(rf'(?<![\d.,^])({_NUMBER}) ?(?:[x×*]|times) ?({_NUMBER})(?![\d^]|[.,]\d| ?[x×*÷/+-])', text)
        if len(found) != 1: continue
        a, b = (n.replace(',', '') for n in found[0])
        if re.fullmatch('10+', a) and not re.fullmatch('10+', b): a, b = b, a
        if re.fullmatch('10+', b) and _right(w) in (None, F(a) * int(b)): return a, int(b)
    return None


@rule('adds_zeros_by_habit')
def _(w): q = _product(w); return bool(q) and '.' in q[0] and _said(w)[0] == q[0] + str(q[1])[1:]
# 600 × 100 = 600 can also be a number that was only copied, so there nothing is said
@rule('only_the_zeros_of_the_power')
def _(w): q = _product(w); return bool(q) and _said(w)[1] != F(q[0]) and '.' not in q[0] and q[0].endswith('0') and not re.fullmatch('10+', q[0]) and _said(w)[1] == int(q[0].rstrip('0') or 0) * q[1]
