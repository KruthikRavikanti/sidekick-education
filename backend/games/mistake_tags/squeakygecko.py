"""Squeaky Gecko: reading decimals to thousandths, and comparing them. Every rule works the slip out from the numbers in the problem."""
import re
from fractions import Fraction

from backend.games.mistakes import rule

PLACES = {'oneth': 0, 'tenth': 1, 'hundredth': 2, 'thousandth': 3, 'ten-thousandth': 4}
_PLACE = r'(ten-thousandth|thousandth|hundredth|tenth|oneth)s?\b'
_SMALL = {name: i for i, name in enumerate('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split())}
_TENS = {name: 20 + 10 * i for i, name in enumerate('twenty thirty forty fifty sixty seventy eighty ninety'.split())}


def _whole(text):
    """'three hundred five' or '305' as 305, or None when it is anything else."""
    text = text.strip(' .,:;"\'').replace('-', ' ')
    if re.fullmatch(r'\d+', text):
        return int(text)
    total, seen = 0, False
    for word in text.split():
        if word == 'hundred' and total and total < 10: total *= 100
        elif word in _SMALL or word in _TENS: total += _SMALL.get(word, _TENS.get(word)); seen = True
        elif word != 'and' or not seen: return None
    return total if seen else None


def spoken(text):
    """'four and sixty-two thousandths' as (4, 62, 3): the wholes, how many, and the place. None when nothing like that is there."""
    match = re.search(r'((?:(?:\d+|[a-z]+(?:-[a-z]+)?)\s+)+)' + _PLACE, text)
    if not match:
        return None
    said = match[1].split()
    while said and _whole(said[0]) is None:
        said.pop(0)
    said = ' '.join(said); parts = said.split(' and ')
    if len(parts) == 2 and None not in (_whole(parts[0]), _whole(parts[1])):
        return _whole(parts[0]), _whole(parts[1]), PLACES[match[2]]
    count = _whole(said)
    return None if count is None else (0, count, PLACES[match[2]])


def decimals(text):
    return re.findall(r'(?<![\d.])\d*\.\d+(?!\d|\.\d)', text)


def split(number):
    front, back = number.split('.')
    return int(front or 0), back


@rule('reads_decimal_as_whole')
def _(w):
    found = decimals(w.text)
    if len(found) == 1 and re.search(r'\bwords?\b|\bread\b|\bname\b|\bsay\b', w.text) and not re.search(_PLACE, w.words):
        front, back = split(found[0]); said = w.words.split(' and ')
        return (_whole(said[-1]) == int(back) and len(back) > 1 or _whole(w.words) == int(back)) and (len(said) == 1 or _whole(said[0]) == front)
    q = None if found or len(re.findall(_PLACE, w.text)) != 1 else spoken(w.text)   # two places named: another kind of question
    return bool(q) and q[2] > 0 and q[0] == 0 and w.k == q[1] and q[1] > 0


@rule('expects_oneths')
def _(w):
    found = decimals(w.text)
    if len(found) == 1:
        front, back = split(found[0]); asked = re.search(r'\b(\d)\b(?![./]\d).*?\bin (?:the (?:number|decimal) )?' + re.escape(found[0]), w.text)
        if asked and back.count(asked[1]) == 1 and asked[1] != '0' and asked[1] not in str(front):   # one digit: its place or its value
            place = back.index(asked[1]) + 1; name = re.fullmatch(r'(?:the |in the )?' + _PLACE + r'(?: place)?\.?', w.words.strip())
            if name: return PLACES[name[1]] == place - 1
            said = re.fullmatch(r'(\d+|[a-z]+) ' + _PLACE + r'\.?', w.words.strip())
            if said: return _whole(said[1]) == int(asked[1]) and PLACES[said[2]] == place - 1
            return 'value' in w.text and place > 1 and w.k == Fraction(int(asked[1]), 10 ** (place - 1))
        q = spoken(w.words)
        if q: return q == (front, int(back), len(back) - 1)
        if 'expanded' in w.text and back[0] == '0':
            parts = [Fraction(x) for x in re.findall(r'\d*\.?\d+', w.words)]
            slip = ([Fraction(front)] if front else []) + [Fraction(int(x), 10 ** i) for i, x in enumerate(back) if x != '0']
            return '/' not in w.words and parts == slip
        return False
    q = None if found or len(re.findall(_PLACE, w.text)) != 1 else spoken(w.text)   # two places named: another kind of question
    return bool(q) and q[1] > 0 and q[2] > 0 and w.k == q[0] + Fraction(q[1], 10 ** (q[2] + 1))


def _slip(w, short):
    """Did the child take the decimal with fewer places (short) or with more places for the greater one? Signs, a pick, or a list in order."""
    given = decimals(w.text)
    if len(given) < 2 or len({split(x)[0] for x in given}) != 1 or re.search(r'[+×÷]|\d ?- ?\d', w.text):
        return False
    if len(given) == 2 and re.search(r'\btrue\b', w.text):   # true or false: 2.09 > 2.135
        claim = re.findall(r'[<>]|\b(?:greater|more|larger|bigger|less|smaller) than\b', w.text)
        if len(claim) != 1 or not (w.yes or w.no) or re.search(r"\bnot\b|n't", w.text) or Fraction(given[0]) == Fraction(given[1]): return False
        up = claim[0] in '>' or claim[0].split()[0] in ('greater', 'more', 'larger', 'bigger'); top, other = given if up == w.yes else given[::-1]
        return Fraction(top) < Fraction(other) and (len(split(top)[1]) < len(split(other)[1])) == short and len(split(top)[1]) != len(split(other)[1])
    who = re.findall(r'\b([A-Z][a-z]+)\b[^.,;?A-Z\d]*(\d*\.\d+)', w.raw) if len(given) == 2 and not re.search(r'\d', w.kid) else []   # Kim jumped 4.6 m and Jo 4.635 m. Who jumped farther?
    if len(who) == 2 and who[0][0] != who[1][0] and re.search(r'\bwho\b|\bwhose\b', w.text):
        most = re.search(r'\b(?:farther|further|farthest|longer|longest|taller|tallest|heavier|heaviest|more|most|higher|highest|greater|greatest)\b', w.text)
        picked = [n for name, n in who if re.search(rf'\b{name.casefold()}\b', w.words)]
        if not most or len(picked) != 1 or re.search(r'\bfast|\bless|\bshort', w.text): return False
        top, other = picked[0], next(n for _, n in who if n != picked[0]) if who[0][1] != who[1][1] else picked[0]
        return Fraction(top) < Fraction(other) and (len(split(top)[1]) < len(split(other)[1])) == short and len(split(top)[1]) != len(split(other)[1])
    said, size = decimals(w.words), lambda x: len(split(x)[1]) * (-1 if short else 1)
    if len(given) == 2:
        sign = re.findall(r'[<>=]', w.words)
        if len(sign) == 1 and len(said) in (0, 2):
            a, b = said if len(said) == 2 else given
            if sorted((a, b)) != sorted(given) or sign[0] == '=': return False
            top, other = (a, b) if sign[0] == '>' else (b, a)
        elif len(said) == 1 and said[0] in given and given[0] != given[1]:
            low, high = re.search(r'smaller|less\b|least|smallest', w.text), re.search(r'bigger|greater|larger|more\b|greatest|biggest|largest', w.text)
            if bool(low) == bool(high): return False
            rest = given[1] if said[0] == given[0] else given[0]; top, other = (rest, said[0]) if low else (said[0], rest)
        else:
            return False
        return Fraction(top) <= Fraction(other) and size(top) > size(other)
    first = re.search(r'\b(least|smallest|greatest|largest|biggest)\b', w.text)
    if not first or sorted(said) != sorted(given) or not re.search(r'order|\bto (?:the )?(?:least|greatest|largest|smallest|biggest)|first', w.text):
        return False
    down = first[1] in ('greatest', 'largest', 'biggest'); right = sorted(given, key=Fraction, reverse=down); slip = sorted(given, key=lambda x: (size(x), Fraction(x)), reverse=down)
    return said == slip and [Fraction(x) for x in said] != [Fraction(x) for x in right]


@rule('longer_decimal_is_greater')
def _(w): return _slip(w, False)
@rule('thousandths_are_tiny')
def _(w): return _slip(w, True)
