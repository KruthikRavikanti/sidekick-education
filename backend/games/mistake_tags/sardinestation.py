"""Sardine Station: dividing by a two-digit number. Every rule works the slip out from the numbers in the problem."""
import re

from backend.games.mistakes import rule


def division(w):
    """(number, divisor, quotient) when the problem, or else the answer key's working, is one whole division without a remainder. None when there are two.
    When the problem names the chunks too (672 ÷ 16, with 640 ÷ 16 and 32 ÷ 16), it is the one that the key answers."""
    every, key = [], ends(w.answer)
    for text in (w.text, w.check):
        text = re.sub(r'(?<=\d),(?=\d{3}\b)', '', text)
        found = [(int(a), int(b)) for a, b in re.findall(r'\b(\d+) ?(?:÷|/|divided by) ?(\d+)\b', text)]
        found += [(int(b), int(a)) for a, b in re.findall(r'\b(\d+) ?[×x*] ?[?_]+ ?= ?(\d+)\b', text)] + [(int(b), int(a)) for a, b in re.findall(r'[?_]+ ?[×x*] ?(\d+) ?= ?(\d+)\b', text)]
        every += [q for q in dict.fromkeys(found) if q[1] > 9 and q[0] > q[1] and q[0] % q[1] == 0]
        if len(set(every)) == 1 and key in (None, every[0][0] // every[0][1]):
            return (*every[0], every[0][0] // every[0][1])
    fits = [q for q in dict.fromkeys(every) if q[0] // q[1] == key]
    return (*fits[0], key) if len(fits) == 1 and all(q[1] == fits[0][1] and q[0] <= fits[0][0] for q in every) else None


def last(w): return ends(w.words)


def ends(text):
    """The number an answer ends on: the only one, or the one after the last = or `so`."""
    text = re.sub(r'(?<=\d),(?=\d{3}\b)', '', str(text or '').casefold())
    end = re.search(r'(?:=|\bso\b|\bis\b) *(\d+) *(?:[a-z]+)? *[.!]?$', text)
    one = re.findall(r'\d+', text)
    return int(end[1]) if end else int(one[0]) if len(one) == 1 and not re.search(r'\d[./]\d', text) else None


@rule('stops_with_a_group_left')
def _(w):
    q = division(w)
    if not q:
        return False
    m = re.fullmatch(r'(\d+) ?(?:r|rem|remainder|left over|with) ?\.? ?(\d+)(?: left)?', re.sub(r'(?<=\d),(?=\d{3}\b)', '', w.words).strip())
    if m:
        a, rest = int(m[1]), int(m[2])
        return rest >= q[1] and q[0] in (a * q[1] + rest, a * 10 * q[1] + rest)
    tens = q[2] // 10 * 10
    return tens > 0 and tens != q[2] and w.k == tens and not re.search(r'\bestimat|\babout how|\bround', w.text)


@rule('drops_the_zero_in_the_quotient')
def _(w):
    q = division(w)
    return bool(q) and '0' in str(q[2]) and last(w) == int(str(q[2]).replace('0', ''))


@rule('reads_tens_chunk_as_ones')
def _(w):
    digit = re.search(r'\bdigit (\d) (?:of|in) the quotient\b[^?]*\b(?:groups|stands? for|worth|mean)', w.text)
    if digit: return w.right == 10 * int(digit[1]) and w.k == int(digit[1])
    q = division(w)
    if not q or not 10 < q[2] < 100 or q[2] % 10 == 0:
        return False
    rhyme = bool(re.search(r'\bbring (?:it |them |the \w+ )?down\b', w.words)) and not re.search(r'\d', w.words)
    return rhyme or last(w) == q[2] // 10 + q[2] % 10


@rule('next_chunk_the_other_way')
def _(w):
    q = division(w)
    if not q or q[2] < 11 or q[2] % 10 == 0:
        return False
    tens, ones = q[2] // 10 * 10, q[2] % 10
    # with 5 ones both slips are just ten off, and that can be a slip in the tens: then the chunk has to stand there
    if ones == 5 and not re.search(rf'(?:[×x*] ?(?:{tens}|{tens + 10})|\b(?:{tens}|{tens + 10}) ?[×x*+-])', w.text + ' ' + w.words):
        return False
    return last(w) in (tens - ones, tens + 10 + (10 - ones))
