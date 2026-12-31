"""Rules for Pie Court (8.F.B.4): a linear function written from a story, and what its two numbers mean."""
import re
from fractions import Fraction

from backend.games.mistakes import F, rule

_N = r'(?:\d+/\d+|\d*\.\d+|\d+)'
_NAMES = {'slope', 'intercept', 'y-intercept', 'rate', 'change', 'coefficient', 'constant', 'initial', 'value', 'm', 'b', 'x', 'y', 'number', 'variable', 'term'}
_SMALL = {'is', 'the', 'a', 'an', 'and', 'of', 'it', "it's", 'its', 'means', 'mean', 'are', 'that', 'this', 'in', 'equation', 'rule', 'function', 'line', 'so', 'called', 'with'}


def _line(text):
    """`C = 9 + 15n` as (15, 9). None when it is not one linear rule in one letter."""
    text = re.sub(r'[$\s]', '', text.casefold()).replace('*', '').replace('·', '')
    side = text.split('=')
    if len(side) > 2: return None
    side = side[-1].rstrip('.')
    if not re.fullmatch(rf'[+-]?(?:{_N}[a-z]?|[a-z])(?:[+-](?:{_N}[a-z]?|[a-z]))*', side): return None
    total, letters = [Fraction(0), Fraction(0)], set()
    for sign, count, letter in re.findall(rf'([+-]?)({_N})?([a-z])?', side):
        if count or letter:
            total[0 if letter else 1] += (F(count) if count else 1) * (-1 if sign == '-' else 1)
            if letter: letters.add(letter)
    return tuple(total) if len(letters) == 1 else None


def _both(w):
    """(the rule in the answer key, the rule the child wrote), when both can be read and the key has a start and a rate."""
    key, said = _line(w.answer), _line(w.words)
    return (key, said) if key and said and key[0] and key[1] and key != said else None


@rule('swaps_start_and_rate')
def _(w): q = _both(w); return bool(q) and q[1] == (q[0][1], q[0][0])


def _total_for(w):
    """$15 once and $8 for each GB, what do 4 GB cost: (4, the other two numbers). Only when the right answer is one of them times 4 plus the other."""
    asked = re.findall(r'[^.?!]*\?', re.sub(r'(?<=\d)\.(?=\d)', '#', w.text))
    n = [F(v.replace('#', '.')) for v in re.findall(r'\d+(?:#\d+)?', asked[-1])] if asked else []
    every = [F(v) for v in re.findall(_N, w.text)]
    if len(n) != 1 or len(every) != 3 or w.right is None or len(set(every)) != 3: return None
    once, rate = [v for v in every if v != n[0]]
    return (n[0], once, rate) if w.right in (once * n[0] + rate, rate * n[0] + once) else None


@rule('one_time_amount_every_time')
def _(w):
    t = _total_for(w)
    if t: return t[0] > 1 and w.says(t[0] * (t[1] + t[2]))
    key, sum_first = _line(w.answer), re.fullmatch(rf'(?:[a-z](?:\([a-z]\))? ?= ?)?\(\$?({_N}) ?\+ ?\$?({_N})\) ?[*×·]? ?[a-z]\.?', w.words)
    if key and sum_first: return key[0] > 0 < key[1] and sorted(F(v) for v in sum_first.groups()) == sorted(key)
    q = _both(w); return bool(q) and q[0][0] + q[0][1] != 0 and q[1] == (q[0][0] + q[0][1], 0)


def _given(w):
    """The rule printed in the problem, as (rate, start), and the problem without it."""
    found = re.search(rf'\b(?:[a-z]\([a-z]\)|[a-z]) ?= ?(-? ?(?:\$?{_N} ?[a-z]?\b|[a-z]\b)(?: ?[+-] ?\$?(?:{_N} ?[a-z]?\b|[a-z]\b))+)', w.text)
    line = _line(found[1]) if found else None
    return (line, w.text[:found.start()] + ' ' + w.text[found.end():]) if line and line[0] and line[1] else None


def _words(text): return {v for v in re.findall(r"[a-z][a-z'-]*", text.casefold())} - _SMALL


@rule('numbers_without_meaning')
def _(w):
    if not _given(w) or not _words(w.answer) - _NAMES: return False      # the key itself must tell something about the story
    if re.search(r'\b(?:slope|intercept|rate of change|initial value)\b', w.text): return False      # then a name or a number may be what is asked
    said = _words(w.words)
    return bool(said & {'slope', 'intercept', 'y-intercept', 'coefficient', 'constant', 'rate', 'initial'}) and not said - _NAMES


def _table(w):
    """The values at 1, 2, 3 of a table told in words: `1 hour costs $35, 2 hours cost $50` or `x: 1, 2, 3 and y: 35, 50, 65`. (what 0 gives, what 1 gives)"""
    n = [F(v) for v in re.findall(_N, w.text)]
    if len(n) < 4 or len(n) % 2: return None
    k = len(n) // 2; found = set()
    for x, y in ((n[::2], n[1::2]), (n[1::2], n[::2]), (n[:k], n[k:])):
        if all(b - a == 1 for a, b in zip(x, x[1:])) and x[0] in (0, 1) and len({b - a for a, b in zip(y, y[1:])}) == 1 and y[0] != y[1]:
            step = y[1] - y[0]; start = y[0] - step * x[0]; found.add((start, start + step))
    return found.pop() if len(found) == 1 else None


_START = r'\b(?:start(?:s|ed|ing)?|initial|before|at first|to begin with|in the beginning|already|when (?:it|he|she) (?:was lit|opened|began)|y-intercept)\b'


@rule('start_is_the_first_one')
def _(w):
    if w.k is not None and w.right is not None and re.search(_START, w.text) and re.fullmatch(r'\D*\d[\d,./]*\D*', w.words):   # a number for "what was there at the start?"
        given, table = _given(w), _table(w)
        if given: return given[0][1] == w.right != 0 and w.says(given[0][0] + given[0][1])
        if table: return table[0] == w.right != 0 and w.says(table[1])
    got = _given(w)
    if not got or got[0][1] == abs(got[0][0]) or re.search(r'\bfirst\b|\b1st\b', w.text + ' ' + re.sub(r'(?i)before (?:the |any )?first', '', w.answer)): return False
    (rate, start), rest = got
    units = set(re.findall(r'\b(?:per|each|every|number of|after [a-z]|for [a-z]|any) ([a-z]{3,})', rest + ' ' + w.answer.casefold()))
    units = '|'.join(sorted({re.escape(re.sub(r'(?<=[a-z]{2})s$', '', u)) for u in units}))
    if not units: return False
    asked = {F(v) for v in re.findall(_N, rest)}
    for part in re.split(r'[;,.](?!\d)| and | but ', w.words):
        if not re.search(rf'\b(?:first|1st) (?:{units})s?\b|\b(?:after|at) (?:1|one) (?:{units})\b|\b(?:{units}) (?:1|one)\b', part) or re.search(r'\b(?:before|start\w*|until|without)\b', part): continue
        named = {F(v) for v in re.findall(_N, re.sub(rf'\b(?:after|at) 1 (?:{units})\b|\b(?:{units}) 1\b|\b1st\b', '', part))}
        if named == {start} or (not named and asked == {start} and not re.search(_N, re.sub(r'\b1(?:st)?\b', '', w.words))): return True
    return False
