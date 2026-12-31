"""Moose Movie Night (K.NBT.A.1): a teen number is ten and some ones, put together or taken apart."""
import re

from backend.games.mistakes import rule

_LOOSE = r"(?:(?:and|plus|\+|with) )(\d)(?= (?:more|extra|loose|ones?|dots?|left)\b| ?=)"
_TEN = r"\bten[- ]frame|\b1 ten\b|\b(?:one|a) ten\b|\b10\b"


def _ones(w):
    """The loose ones of `10 and 5 more is what number?`, or None when something else is asked."""
    if re.search(r"how many (?:more|ones|tens|extra)|__|\bminus\b|\d ?-|take away|\bleft\b", w.text) or not re.search(r"what number|how many|= ?\?|= ?$|altogether|in all", w.text): return None
    loose = re.search(_LOOSE, w.text)
    if not loose or not 1 <= int(loose[1]) <= 9 or not re.search(_TEN, w.text): return None
    others = [n for n in re.findall(r"\d+", re.sub(r"^\s*\d+[.)] ", "", w.text)) if n not in ("10", "1", loose[1])]
    n = int(loose[1])
    return n if not others and w.right in (None, 10 + n) else None


@rule('counts_all_by_ones')
def _(w): n = _ones(w); return n is not None and w.k == 100 + n
@rule('forgets_the_full_ten')
def _(w): n = _ones(w); return n is not None and w.k == n


def _teen(w):
    """The teen number that is split into ten and a blank, or None."""
    found = re.search(r"\b(1[1-9]) ?= ?(?:10 ?\+ ?(?:_+|\?)|(?:_+|\?) ?\+ ?10\b)", w.text) or re.search(r"(?:\b10 ?\+ ?(?:_+|\?)|(?:_+|\?) ?\+ ?10) ?= ?(1[1-9])\b", w.text) or re.search(r"\b(1[1-9]) (?:is|equals) (?:10|ten) (?:and|plus) (?:_+|\?|how many)", w.text)
    return int(found[1]) if found and w.right in (None, int(found[1]) - 10) else None


@rule('writes_the_whole_teen_again')
def _(w):
    n = _teen(w)
    return n is not None and (w.k == n or bool(re.fullmatch(rf"(?:{n} ?= ?)?10 ?\+ ?{n}|{n} ?\+ ?10", w.words)))


@rule('writes_teen_as_one_plus_ones')
def _(w):
    teens = [int(n) for n in re.findall(r"\b1[1-9]\b", w.text)]
    if len(set(teens)) != 1 or not re.search(r"(?:_+|\?) ?\+ ?(?:_+|\?)|\bten\b.*\bones?\b", w.text) or re.search(r"how many", w.text): return False
    n = teens[0]; said = re.sub(rf"^{n} ?(?:=|is) ?", "", w.words)
    return bool(re.fullmatch(rf"1 ?(?:\+|and|,) ?{n - 10}", said))
