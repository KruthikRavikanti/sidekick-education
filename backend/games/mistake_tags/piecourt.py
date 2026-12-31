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


@rule('one_time_amount_every_time')
def _(w): q = _both(w); return bool(q) and q[0][0] + q[0][1] != 0 and q[1] == (q[0][0] + q[0][1], 0)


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


@rule('start_is_the_first_one')
def _(w):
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
