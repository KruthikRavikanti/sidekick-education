"""Volcano Birthday: what a digit in a 3-digit number is worth, and ten tens as one hundred. All numbers come from the problem itself."""
import re

from backend.games.mistakes import rule

_PLACE = {'hundreds': 100, 'tens': 10, 'ones': 1}


def digit(w):
    """(the digit, what its place is worth) that a problem about one 3-digit number asks for. None when it does not say which digit, or the digit is there twice."""
    text = re.sub(r'^\s*\d+[.)]\s+', '', w.text); numbers = re.findall(r'(?<![\d.,/])\d{3}(?![\d/]|[.,]\d)', text)
    if len(set(numbers)) != 1 or not re.search(r'\b(?:worth|value|stands? for)\b', text) or re.search(r'expanded|how many times', text):
        return None
    n = numbers[0]; single = set(re.findall(r'(?<![\d.,/])\d(?![\d/]|[.,]\d)', text)); named = re.findall(r'\b(hundreds|tens|ones) (?:place|digit)', text)
    if len(single) == 1 and not named:
        d = single.pop()
        return (int(d), 10 ** (2 - n.index(d))) if n.count(d) == 1 and d != '0' else None
    if len(named) == 1 and not single:
        d = int(n[2 - len(str(_PLACE[named[0]])) + 1])
        return (d, _PLACE[named[0]]) if d else None
    return None


def tens_asked(w):
    """The amount when the problem asks how many tens it is: `How many tens are in 200?`, `130 = ___ tens`. Else None."""
    text = re.sub(r'\b(\d) hundreds\b', r'\g<1>00', re.sub(r'\b(?:one|1|a) hundred\b', '100', re.sub(r'^\s*\d+[.)]\s+', '', w.text)));   # 3 hundreds = __ tens
    text = re.sub(r'\b(?:of|with|holds?) (?:ten|10)\b', 'of ten', text)
    numbers = [int(x) for x in re.findall(r'(?<![\d.,/])\d+(?![\d/]|[.,]\d)', text)]
    if len(numbers) != 1 or numbers[0] < 100 or numbers[0] % 10 or re.search(r'left|more|fewer|hundreds|ones\b', text):
        return None
    asks = re.search(r'\bhow many (?:groups of )?tens\b', text) or re.search(r'=\s*_*\s*tens\b|_+ tens\b', text) or (re.search(r'\bof ten\b', text) and re.search(r'\bhow many (?:packs|boxes|bags|bundles|groups|rods|stacks|strips|rows)\b', text))
    return numbers[0] if asks else None


def meant(w):
    """The amount the child wrote: 40, '4 tens' or '40 candles'. '4 hundreds' is 400, so it is never taken for a 4."""
    said = re.fullmatch(r'(?:it is |the )?(\d+) (hundred|ten|one)s?\.?', w.words.strip())
    return int(said[1]) * _PLACE[said[2] + 's'] if said else w.k


def _expanded(w):
    """`Write 831 in expanded form.`: ([8, 3, 1], [the numbers the child added]). None when it is anything else."""
    n = re.findall(r'(?<![\d.,/])[1-9]{3}(?![\d/]|[.,]\d)', w.text)
    if 'expanded' not in w.text or len(n) != 1 or not re.fullmatch(r'\d+(?: ?\+ ?\d+){2}', w.words.strip()): return None
    return [int(c) for c in n[0]], [int(x) for x in re.findall(r'\d+', w.words)]


@rule('digit_worth_its_face')
def _(w):
    q, k, e = digit(w), meant(w), _expanded(w)
    return e[1] == e[0] if e else bool(q) and q[1] > 1 and k == q[0] != w.right
@rule('digit_one_place_off')
def _(w):
    q, k, e = digit(w), meant(w), _expanded(w)
    if e: return e[1] == [e[0][0] * 10, e[0][1], e[0][2]]
    place = re.search(r'\bwhich digit is in the (tens|ones) place\b', w.text); n = re.findall(r'(?<![\d.,/])\d{3}(?![\d/]|[.,]\d)', w.text)
    if place and len(n) == 1 and len(set(n[0])) == 3 and k is not None: i = {'tens': 1, 'ones': 2}[place[1]]; return w.right == int(n[0][i]) and k == int(n[0][i - 1])   # the digit one to the left
    return bool(q) and k is not None and k != w.right and k in (q[0] * q[1] * 10 if q[1] < 100 else None, q[0] * q[1] // 10 if q[1] == 100 else None)
@rule('does_not_trade_ten_tens')
def _(w):
    tens = re.search(r'\b(1[0-9]|[2-9]\d) (?:tens\b|(?:bundles|boxes|packs|bags|groups|rods|stacks|strips) of (?:10|ten)\b)', w.text)
    if tens and not re.search(r'\bhundreds?\b|\bleft\b|\bmore\b', w.text) and w.right == int(tens[1]) * 10 and len(re.findall(r'\b(?!10\b)\d+\b', w.text)) <= 1:   # 17 tens is 17, or just 17 tens again
        return bool(re.fullmatch(rf'{tens[1]}(?: tens?)' + ('' if tens[1] == '10' else '?'), w.words.strip()))
    have = re.search(r'\b(1[0-9]|[2-9]\d) tens\b', w.text)
    return bool(have and re.search(r'\bhundreds?\b', w.text)) and bool(re.fullmatch(rf'(?:(?:0|no|zero) hundreds?,? ?(?:and )?)?{have[1]} tens?(?: left)?', w.words.strip()))
@rule('counts_ones_not_tens')
def _(w): n = tens_asked(w); return n is not None and w.says(n)
