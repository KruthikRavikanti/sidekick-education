"""Monster Waiter: ordered pairs on the coordinate plane. Every rule works the slip out from the numbers in the problem."""
import re

from backend.games.mistakes import rule

_PAIR = r'\(\s*(\d+)\s*,\s*(\d+)\s*\)'


def pairs(text):
    return [(int(a), int(b)) for a, b in re.findall(_PAIR, text)]


def places(text):
    """Every point the problem speaks of, in order: '(2, 1)' as well as '2 units right and 1 unit up'. Only when it is counted from the origin."""
    walk = r'(\d+) (?:units? |steps? |spaces? )?(?:to the )?(?:right|across)(?: of the origin)?,? (?:and |then )?(?:then )?(\d+) (?:units? |steps? |spaces? )?up'
    return [(int(m[1] or m[3]), int(m[2] or m[4])) for m in re.finditer(_PAIR + '|' + walk, text)]


def said(w):
    """The one pair the child wrote, with or without parentheses, or None."""
    found = pairs(w.words)
    if not found and re.fullmatch(r'\s*\d+\s*,\s*\d+\s*', w.words):
        found = [tuple(int(x) for x in w.words.split(','))]
    return found[0] if len(found) == 1 else None


def asks_pair(w):
    return bool(re.search(r'ordered pair|coordinates|\bpair\b|\bwhere\b|what point|which point|\b(?:write|name|give)\b', w.text))


def asked_axis(w):
    """Which of the two axes the problem names: 'x', 'y', or None for both or neither."""
    named = set(re.findall(r'\b([xy])[- ]axis\b', w.text))
    return named.pop() if len(named) == 1 else None


@rule('reverses_x_y')
def _(w):
    spots, kid = places(w.text), said(w)
    if len(spots) != 1 or spots[0][0] == spots[0][1] or re.search(r'\baxis\b', w.text):
        return False
    a, b = spots[0]
    if kid:
        return not pairs(w.text) and asks_pair(w) and kid == (b, a)
    across = re.search(r'\bacross\b|x[- ]coordinate|x[- ]value|\bto the right\b|how far right|first number', w.text)
    up = re.search(r'how far (?:to go )?up|\bup\b|y[- ]coordinate|y[- ]value|second number', w.text)
    return bool(pairs(w.text)) and bool(across) != bool(up) and w.k == (b if across else a)


@rule('zero_picks_the_wrong_axis')
def _(w):
    spots, kid = pairs(w.text), said(w)
    axis, walk = asked_axis(w), re.search(r'\b(\d+) (?:(?:blocks?|units?|steps?|spaces?) )?(?:to the )?(?:east|right|across)[^.?!]*?\b(\d+) (?:(?:blocks?|units?|steps?|spaces?) )?(?:north|up)', w.text)
    if len(spots) == 1 and axis and w.yes and re.match(r'(?:no|false)\b', w.answer.casefold()) and re.search(r'\b(?:on|lies|is)\b', w.text):   # true or false: (0, 7) is on the x-axis
        return sorted(spots[0])[0] == 0 != sorted(spots[0])[1] and axis == ('x' if spots[0][0] == 0 else 'y')
    if walk and not kid and re.search(r'x[- ]axis', w.text) and re.search(r'y[- ]axis', w.text) and spots in ([], [(0, 0)]):   # 0 blocks east and 6 blocks north: on which axis?
        spots = [(int(walk[1]), int(walk[2]))]
    if len(spots) == 1 and not kid and sorted(spots[0])[0] == 0 != sorted(spots[0])[1]:   # (0, 4): which axis?
        named = re.fullmatch(r'(?:it is |on )*(?:the )?([xy])(?:[- ]axis)?\.?', w.words.strip())
        return bool(re.search(r'\baxis\b|\baxes\b', w.text)) and bool(named) and named[1] == ('x' if spots[0][0] == 0 else 'y')
    axis = asked_axis(w)
    if not axis or not kid or sorted(kid)[0] != 0 or sorted(kid)[1] == 0:
        return False
    swapped = kid[0] == 0 if axis == 'x' else kid[1] == 0
    if len(spots) > 1:   # which of these points lies on that axis?
        return swapped and kid in spots and kid[::-1] in spots and bool(re.search(r'\bwhich\b', w.text))
    far = re.search(r'\b(\d+) (?:units?|steps?|spaces?)\b', w.text)
    return not spots and swapped and bool(far) and int(far[1]) == max(kid) and asks_pair(w)


@rule('counts_lines_not_units')
def _(w):
    spots, kid = places(w.text), said(w)
    return len(spots) == 1 and bool(kid) and not pairs(w.text) and asks_pair(w) and kid == (spots[0][0] + 1, spots[0][1] + 1)


@rule('counts_from_the_last_point')
def _(w):
    spots, kid = places(w.text), said(w)
    if len(spots) == 2 and kid == spots[0] != (0, 0) and re.search(r'where do(?:es)? (?:you|he|she|they|\w+) start', w.text): return bool(re.search(r'origin|\(0, ?0\)|corner', w.answer.casefold()))   # it starts at the last point
    if len(spots) == 2 and not kid and spots[0] != (0, 0) and w.k is not None and w.right is not None and re.search(r'\baxis\b|\borigin\b', w.text) and not re.search(r'distance|\bfrom (?:point )?[a-z]\b|how many units (?:is it )?between', w.text):
        (a, b), (c, d) = spots   # how many units is C to the right of the y-axis? 1 + 5
        across = w.right == c != d or bool(re.search(r'right of the (?:y|origin)|from the y-axis', w.text)); return w.k == (a + c if across else b + d) and w.right == (c if across else d) and w.k not in (a, b)
    if len(spots) < 2 or not kid or not asks_pair(w) or re.search(r'\bfrom (?:there|point [a-z]|[a-z]\b|\()|midpoint|distance|translat|\bmoves?\b', w.text.replace('from a point', '')):
        return False
    if len(pairs(w.text)) < len(spots) and 'origin' not in w.text or re.search(r'\b(?:starts?|starting|stands?|is now) (?:at|on) \((?!\s*0\s*,\s*0)', w.text):   # then it may really be counted from that point
        return False
    (a, b), (c, d) = spots[-2:]
    return (a, b) != (0, 0) and kid == (a + c, b + d)
