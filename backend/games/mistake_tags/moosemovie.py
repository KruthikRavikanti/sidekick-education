"""Moose Movie Night (K.NBT.A.1): a teen number is ten and some ones, put together or taken apart."""
import re

from backend.games.mistakes import rule

_LOOSE = r"(?:(?:and|plus|\+|with) )(\d)(?= (?:more|extra|loose|single|ones?|dots?|left)\b| ?=)"
_TEN = r"\b(?:bundle|box|bag|pack|stack|tower|rod|stick|row|train) of (?:10|ten)\b|\bten[- ]frame|\b1 ten\b|\b(?:one|a) ten\b|\b10\b"


def _ones(w):
    """The loose ones of `10 and 5 more is what number?`, or None when something else is asked."""
    blank = re.search(r"(?:\b(?:make|makes|is|are)|=) ?_+\s*(?:sticks|dots|in all)?\W*$", w.text)   # 1 ten and 2 ones make ____
    if re.search(r"how many (?:more|ones|tens|extra)|\d ?[+] ?_|_ ?[+]|\bminus\b|\d ?-|take away|\bleft\b", w.text) or not (blank or re.search(r"what number|how many|= ?\?|= ?$|altogether|in all", w.text)) or "__" in w.text and not blank: return None
    loose = re.search(_LOOSE, w.text) or re.search(r"\b10 [a-z]+ in (?:a|the|one) (?:box|bag|pack|carton|bundle)\b[^.?]*\band (\d) [a-z]+\b(?! in\b)[^?]*how many", w.text)   # 10 eggs in a box and 7 on the table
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
    both = re.search(r"\b(1[1-9]) ?= ?_+ ?[+] ?_+", w.text)   # write 19 as a ten and some ones: 19 = __ + __
    if n is None and both and int(both[1]) in {int(x) for x in re.findall(r"\b1[1-9]\b", w.text)} and len(set(re.findall(r"\b1[1-9]\b", w.text))) == 1: return bool(re.fullmatch(rf"(?:{both[1]} ?= ?)?10 ?\+ ?{both[1]}|{both[1]} ?\+ ?10", w.words))
    return n is not None and (w.k == n or bool(re.fullmatch(rf"(?:{n} ?= ?)?10 ?\+ ?{n}|{n} ?\+ ?10", w.words)))


@rule('writes_teen_as_one_plus_ones')
def _(w):
    teens = [int(n) for n in re.findall(r"\b1[1-9]\b", w.text)]
    one = re.fullmatch(r"\W*(1[1-9]) ?= ?(?:_+|\?) ?[+] ?([1-9])\W*", w.text)   # 18 = ___ + 8
    if one and int(one[1]) - 10 == int(one[2]): return w.k == 1 and w.right in (None, 10)
    if len(set(teens)) != 1 or not re.search(r"(?:_+|\?) ?\+ ?(?:_+|\?)|\bten\b.*\bones?\b", w.text) or re.search(r"how many", w.text): return False
    n = teens[0]; said = re.sub(rf"^{n} ?(?:=|is) ?", "", w.words)
    return bool(re.fullmatch(rf"1 ?(?:\+|and|,) ?{n - 10}", said))
