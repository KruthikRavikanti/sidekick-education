"""The Great Soup Race: odd and even by pairs, and an even number as two equal parts."""
import re

from backend.games.mistakes import rule


def _numbers(text):
    return [int(x) for x in re.findall(r'(?<![\d./])\d+(?![\d/]|\.\d)', text)]


def _called(text):
    """'odd' or 'even' when a text says exactly one of them and does not turn it round."""
    said = set(re.findall(r'\b(odd|even)\b', text))
    return said.pop() if len(said) == 1 and not re.search(r"\bnot\b|n't\b", text) else None


def _single(w):
    """The one number the question is about, when it asks whether it is odd or even."""
    text = re.sub(r'\bmakes? \d+ (?:pairs?|twos)\b|\b\d+ (?:\w+ )?(?:is|are) left(?: over)?\b', '', w.text)
    found = set(_numbers(text))
    if len(found) != 1 or not (re.search(r'\bodd\b', w.text) and re.search(r'\beven\b', w.text)):
        return None
    return found.pop()


def _picked(w):
    """(all numbers, 'odd' or 'even', the numbers the child picked) for "Circle the odd numbers: 6, 9, 11"."""
    asked, every, mine = _called(w.text), _numbers(w.text), _numbers(w.words)
    if not asked or len(set(every)) < 3 or not mine or len(set(mine)) != len(mine) or not set(mine) <= set(every) or re.search(r'[+=]', w.words):
        return None
    if not re.search(r'\b(?:which|circle|tap|find|color|colour|mark|write|list|underline)\b', w.text) or re.search(r'how many|\bbetween\b', w.text):
        return None
    return set(every), asked, set(mine)


def _odd(n):
    return n % 2 == 1


@rule('big_numbers_are_even')
def _(w):
    n = _single(w)
    # 17 makes 8 pairs, and 8 is even too: then nobody knows which of the two slips it was
    return n is not None and n > 10 and _odd(n) and (_odd(n // 2) or 'big' in w.words) and _called(w.words) == 'even' and not re.search(r'\bpairs?\b|\bleft\b|\bends?\b', w.words)


@rule('looks_at_the_number_of_pairs')
def _(w):
    n = _single(w)
    if n is not None:
        said = _called(w.words)
        if said is None or (said == 'odd') == _odd(n) or (said == 'odd') != _odd(n // 2) or n < 2:
            return False
        told = re.search(r'\b(\d+) (?:pairs?|twos|groups of (?:2|two))\b', w.words)
        # without a word about pairs nothing is claimed: a bare "odd" for 6 can also be a guess, or the two words mixed up
        given = re.search(r'\bmakes? (\d+) (?:pairs?|twos)\b', w.text)   # the problem itself says how many pairs there are
        return bool(told) and int(told[1]) == n // 2 or bool(given) and not told and int(given[1]) == n // 2
    q = _picked(w)
    if not q:
        return False
    every, asked, mine = q
    right = {x for x in every if _odd(x) == (asked == 'odd')}
    slip = {x for x in every if _odd(x // 2) == (asked == 'odd')}
    first = {x for x in every if _odd(int(str(x)[0])) == (asked == 'odd')}
    return mine == slip and slip not in (right, first, every - right)


def _addends(w):
    """(the number, a, b) when a number has to be written as two equal numbers and the child wrote a + b."""
    m = re.fullmatch(r'(?:(\d+) ?= ?)?(\d+) ?\+ ?(\d+)(?: ?= ?(\d+))?\.?', w.words)
    if not m or not re.search(r'\b(?:equal|same|double|doubles|twins?)\b', w.text) or re.search(r'\b(?:three|3|four|4) (?:equal|same)|[+] ?\d', w.text):
        return None
    key = re.search(r'(\d+) ?\+ ?(\d+)', w.answer)
    every = set(_numbers(w.text)) - {2}
    whole = int(key[1]) + int(key[2]) if key and key[1] == key[2] else every.pop() if len(every) == 1 else None
    return (whole, int(m[2]), int(m[3])) if whole and whole % 2 == 0 else None


@rule('writes_unequal_addends')
def _(w):
    q = _addends(w)
    return bool(q) and q[1] != q[2] and q[1] + q[2] == q[0] and 0 not in q


@rule('writes_the_number_twice')
def _(w):
    twin = re.search(r'\bwhat number plus itself (?:makes|is|equals) (\d+)\b', w.text)
    if twin: return w.k == int(twin[1]) and w.right in (None, int(twin[1]) / 2)
    q = _addends(w)
    return bool(q) and q[1] == q[2] == q[0]
