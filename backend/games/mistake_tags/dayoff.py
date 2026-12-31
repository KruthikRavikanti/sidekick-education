"""Skyscraper's Day Off: a times fact turned around, and three numbers multiplied. Everything is read from the numbers of the problem."""
import re

from backend.games.mistakes import rule

_X = r' ?[x×*·] ?'
_ONLY = r'(?<![\d.,/])'


def _pairs(w):
    return [(int(a), int(b)) for a, b in re.findall(rf'{_ONLY}(\d+){_X}(\d+)(?![\d/]|\.\d|{_X}\d)', w.text)]


def _turned(w):
    """(a, b, the known product) when the problem gives a × b = c and asks for b × a. Else None."""
    rows = re.findall(r'\b(\d+) (?:rows|groups|bags|boxes|plates|packs|teams|shelves|stacks|jars|tables|lines) (?:of|with) (\d+)\b', w.text)   # 3 rows of 9, that is 27. 9 rows of 3?
    if len(rows) == 2:
        a, b = (int(x) for x in rows[0]); rest = re.findall(r'\d+', re.sub(r'\b\d+ [a-z]+ (?:of|with) \d+\b', ' ', w.text))
        return (a, b, a * b) if rows[1] == rows[0][::-1] and a != b and rest == [str(a * b)] and w.right in (None, a * b) else None
    known = re.search(rf'{_ONLY}(\d+){_X}(\d+) ?= ?(\d+)(?![\d/]|\.\d|{_X}\d)', w.text)
    if not known or re.search(r'[+÷]|\d ?- ?\d', w.text):
        return None
    a, b, c = (int(x) for x in known.groups())
    return (a, b, c) if a * b == c and a != b and (b, a) in _pairs(w) and w.right in (None, c) else None


def _same(w):
    """The problem asks whether a × b and b × a are the same."""
    pairs = _pairs(w)
    return len(pairs) == 2 and pairs[0] == pairs[1][::-1] and pairs[0][0] != pairs[0][1] and bool(re.search(r'true|\bsame\b|\bequal\b', w.text)) and not re.search(r'\bnot\b|different|n\'t|≠|false statement', w.text)


@rule('order_changes_product')
def _(w):
    q = _turned(w)   # worked out again, and one group too many or too few
    return bool(q) and w.says(q[2] - q[0], q[2] + q[0], q[2] - q[1], q[2] + q[1]) and w.k != int(str(q[2])[::-1]) or not q and _same(w) and w.no


@rule('answer_turned_around_too')
def _(w):
    q = _turned(w)
    if not q or not 9 < q[2] < 100 or q[2] % 10 == 0: return False   # 2 for 20 can also be a 0 that got lost
    turned = int(str(q[2])[::-1])
    return turned not in (q[2] - q[0], q[2] + q[0], q[2] - q[1], q[2] + q[1], q[0] + q[1], q[0], q[1]) and w.says(turned)


def _three(w):
    """The three numbers of a × b × c, from the problem or from the key's own working. None when anything else is in there."""
    if re.search(r'[+÷]|\d ?- ?\d', w.text):
        return None
    plain = lambda text: re.sub(r'[()\[\]]', '', text)
    for text in (plain(w.text), re.split('[=≈]', plain(w.check))[0]):
        found = re.search(rf'{_ONLY}(\d+){_X}(\d+){_X}(\d+)(?![\d/]|\.\d|{_X}\d)', text)
        if found:
            q = tuple(int(x) for x in found.groups())
            return q if min(q) > 1 and w.right in (None, q[0] * q[1] * q[2]) else None
    return None


@rule('left_to_right_only')
def _(w):
    if w.no and re.search(rf'\d{_X}\d', w.text) and (re.search(r'\b(?:can|may|could)\b.*\bfirst\b', w.text) or re.search(r'\([^()]*\).*=.*\([^()]*\)', w.text) and re.search(r'true|\bsame\b|\bequal\b', w.text)):
        left, right = ([sorted(re.findall(r'\d+', side)) for side in w.text.split('=')[:2]] + [None])[:2]
        return right is None or left == right
    q = _three(w)
    if not q: return False
    first = q[0] * q[1]; ones = first % 10 * q[2]   # 15 × 2 with the 1 of the 10 lost (20), or both products side by side (210)
    if not 10 < first < 100 or q[2] > 9 or ones < 10: return False
    return w.says(first // 10 * q[2] * 10 + ones % 10, int(f'{first // 10 * q[2]}{ones}'))


@rule('adds_the_last_number')
def _(w):
    q = _three(w)
    if not q: return False
    a, b, c = q; other = {a + b + c, a * b, a * c, b * c, a * b * c}   # what another slip gives too
    return bool({a * b + c, a * c + b, b * c + a} - other & {w.k}) and w.says(*({a * b + c, a * c + b, b * c + a} - other))
