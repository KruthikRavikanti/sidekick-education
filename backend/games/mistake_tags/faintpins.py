"""Fainting Pins: small sums within 10 and sums past ten. Read from the two numbers and the sign in the problem."""
import re

from backend.games.mistakes import rule


def _sum(w):
    """(a, sign, b) when the problem is one sum or one take away with two whole numbers under 20, else None."""
    text = re.sub(r'^(?:what is )?(\d+) plus (\d+)', r'\1 + \2', re.sub(r'^add (\d+) and (\d+)', r'\1 + \2', w.text))
    for first in (re.match(r'(\d+) ?\+ ?(\d+) ?=.*[?_]', text),):   # 7 + 8 = 7 + 3 + ___ = ___ : the last blank is the sum
        if first and w.right == int(first[1]) + int(first[2]) and (text.count('=') > 1 or re.search(rf'what is {first[1]} ?\+ ?{first[2]}\b', text)): return int(first[1]), '+', int(first[2])
    text = re.sub(r'\bmake (?:a )?(?:10|ten)\b(?: first)?(?: to (?:add|help|find))?', ' ', text)
    told = re.search(r'\?\s*(\d+) ?([+-]) ?(\d+) ?= ?[?_]*\s*$', text)   # a story with its sum written under it, all from the same two numbers
    if told and set(re.findall(r'\d+', text)) == {told[1], told[3]} and w.right == (int(told[1]) + int(told[3]) if told[2] == '+' else int(told[1]) - int(told[3])): return int(told[1]), told[2], int(told[3])
    if len(re.findall(r'\d+', text)) not in (2, 3): return None
    found = re.fullmatch(r'\D*?(\d+) ?([+-]) ?(\d+)(?: ?=? ?[?_.]*)?\s*', text)
    if found: return int(found[1]), found[2], int(found[3])
    dots = re.fullmatch(r'there are (\d+) ([a-z]+)\. (add|take away) (\d+)(?: more)?\.(?: how many \2(?: are there)?(?: now| in all)?\?)?\s*', text)
    return (int(dots[1]), '+' if dots[3] == 'add' else '-', int(dots[4])) if dots else None


def _story(w):
    """(a, sign, b) for a story with two numbers where the key says which math it is: `There are 8 ducks. 3 swim away. How many are left?`"""
    n = [int(x) for x in re.findall(r'\d+', w.text)]
    if len(n) != 2 or w.right is None or re.search(r'how many (?:\w+ )?(?:more|fewer|less)|\bthan\b|\beach\b|\d ?[+-] ?\d', w.text): return None
    if w.right == n[0] - n[1] and re.search(r'\bleft\b|\bstill\b|\bremain', w.text): return n[0], '-', n[1]
    return (n[0], '+', n[1]) if w.right == n[0] + n[1] else None


@rule('counts_every_fact')
def _(w):
    q = _sum(w)
    if not q: return False
    a, sign, b = q
    if sign == '+': return min(a, b) > 1 and a + b <= 10 and w.says(a + b - 1)
    return 1 < b < a <= 10 and a - b != b - 1 and w.says(a - b + 1)   # 9 - 5 = 5 could also be the 5 that was taken


@rule('minus_read_as_plus')
def _(w):
    q = _sum(w) or _story(w)
    return bool(q) and q[1] == '-' and 1 < q[2] < q[0] <= 10 and w.says(q[0] + q[2])


@rule('splits_the_wrong_number')
def _(w):
    blank = re.search(r'(?<!\d)([6-9]) ?\+ ?([2-9]) ?= ?10 ?\+ ?(?:[?_]|$)', w.text)
    parts = re.search(r'(?<!\d)([6-9]) ?\+ ?([2-9]) ?= ?\1 ?\+ ?([1-4]) ?\+ ?(?:[?_]|$)', w.text)
    whole = _sum(w); whole = whole if whole and w.right == whole[0] + whole[2] else None
    if parts and not whole: return int(parts[1]) + int(parts[3]) == 10 and w.says(int(parts[2]))
    if blank and not whole: return int(blank[1]) + int(blank[2]) > 11 and w.says(int(blank[2]))
    q = _sum(w)
    return bool(q) and q[1] == '+' and 6 <= q[0] <= 8 and 2 <= q[2] <= 9 and q[0] + q[2] > 10 and 10 + q[2] != 2 * q[0] and w.says(10 + q[2])


@rule('stops_at_ten')
def _(w):
    q = _sum(w) or _story(w)
    return bool(q) and q[1] == '+' and max(q[0], q[2]) <= 9 and q[0] + q[2] > 11 and w.says(10)   # 9 + 2 = 10 is one off, not this
