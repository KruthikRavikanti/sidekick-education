"""When Pigs Fly: halves and fourths in grade 1. The words of the problem say what was cut, and what the child is asked."""
import re

from backend.games.mistakes import rule

_COUNT = {'one': 1, 'a': 1, 'an': 1, 'two': 2, 'three': 3, 'four': 4}
_UNIT = r'(half|halves|fourths?|quarters?)'
_UNFAIR = r"not equal|n't equal|unequal|not the same size|different sizes?|\bone big\b|\bbig and one\b|\bbigger (?:piece|part|share) and\b|uneven"
_SLANTED = r'corner to corner|\bslant|\bdiagonal|\btriangles?\b|\bsideways\b|\bacross\b'


def _said_yes(w): return w.answer.casefold().startswith(('yes', 'true'))


@rule('two_pieces_are_always_halves')
def _(w): return bool(re.search(_UNFAIR, w.text) and re.search(r'\bhal(?:f|ves)\b|\bfourths?\b|\bquarters?\b|fair|equal shares', w.text)) and w.yes and not _said_yes(w)


@rule('halves_only_one_way')
def _(w):
    # Mia cuts straight down, Tom on a slant. Who made halves? Both did
    straight = re.search(r'\b([a-z]+) (?:cuts|cut|folds|folded) (?:it )?(?:straight|down the middle)', w.text)
    if straight and re.search(r'\bwho (?:made|makes|has|got) (?:halves|a half|equal)', w.text) and re.search(_SLANTED, w.text) and re.search(r'^both\b', w.answer.casefold()):
        return bool(re.fullmatch(rf'(?:only |just )?{straight[1]}\W*', w.words))
    if re.search(_UNFAIR, w.text) or not re.search(r'\bequal\b|same size', w.text) or not _said_yes(w):   # only when the key says yes: 'is this half a fourth?' is a real no
        return False
    more = re.search(r'(?:another|a different|more than one|a new) way', w.text)
    return bool(more or re.search(_SLANTED, w.text) and re.search(rf'\b{_UNIT}\b', w.text)) and w.no


def _parts(w):
    """Every amount in the problem: [(how many, 2 or 4, who has it)]."""
    found = []
    for m in re.finditer(rf'(?:\b([a-z]+) (?:eats|ate|has|had|gets|got|takes|took|colors|colored|paints|painted) )?(?:\b(\d+|one|two|three|four|an?) (?:equal )?)?\b{_UNIT}\b', w.text):
        if not m[2] and m[3] not in ('half', 'fourth', 'quarter'):
            continue   # "cut into fourths" is no amount
        found.append((1 if not m[2] else int(m[2]) if m[2].isdigit() else _COUNT[m[2]], 2 if m[3].startswith('hal') else 4, m[1] or ''))
    return found


def _names(w, unit, who):
    words = r'\bhal(?:f|ves)\b' if unit == 2 else r'\bfourths?\b|\bquarters?\b'
    return bool(re.search(words, w.words) or who and re.search(rf'\b{re.escape(who)}\b', w.words))


@rule('counts_pieces_not_size')
def _(w):
    # one cuts into 2 equal shares, one into 4, the same size: who has more in all?
    cut = re.findall(r'\b([a-z]+) cuts? (?:his|her|their|a|the|one) [a-z ]*?into (2|two|4|four) equal (?:shares|parts|pieces)', w.text)
    if len(cut) == 2 and {_COUNT.get(n, n) for _, n in cut} in ({2, 4}, {'2', '4'}, {2, '4'}, {'2', 4}) and re.search(r'\bsame size\b', w.text) and re.search(r'\bwho (?:has|gets|had) more\b', w.text) and re.search(r'\bin all\b|\baltogether\b', w.text) and re.search(r'\bsame\b', w.answer.casefold()):
        name = {str(_COUNT.get(n, n)): who for who, n in cut}
        return bool(re.search(rf"\b{re.escape(name['4'])}\b", w.words)) and not re.search(rf"\b{re.escape(name['2'])}\b|\bsame\b", w.words)
    q = _parts(w)
    # true or false: 2 fourths is more than 1 half
    if len(q) == 2 and q[0][0] * q[1][1] == q[1][0] * q[0][1] and q[0][0] > q[1][0] and re.search(r'\b(?:is|are) (?:more|bigger|greater) than\b', w.text) and re.search(r'^(?:no|false)\b', w.answer.casefold()) and not re.search(r'\b(?:who|which)\b', w.text):
        return w.yes
    if re.search(r'\b(?:is|are) (?:more|bigger|greater|less|smaller) than\b', w.text): return False
    if len(q) != 2 or q[0][0] * q[1][1] != q[1][0] * q[0][1] or q[0][0] == q[1][0]:
        return False   # only for equal amounts in a different number of pieces, like 2 fourths and 1 half
    many, few = sorted(q, key=lambda p: -p[0])
    if re.search(r'\b(?:same|equal|as much)\b', w.words) and not w.no:
        return False
    return _names(w, many[1], many[2]) and not _names(w, few[1], few[2]) if re.search(r'\b(?:who|which)\b', w.text) else w.no and bool(re.search(r'same|as much|equal', w.text))


@rule('more_shares_look_bigger')
def _(w):
    both = re.search(r'\binto (2|two) equal (?:shares|parts|pieces)\b.*\binto (4|four) equal (?:shares|parts|pieces)\b.*\bbigger (?:shares|parts|pieces)', w.text)
    if both and re.search(r'^2\b|^two\b', w.answer.casefold()): return bool(re.match(r'(?:4|four)\b', w.words))
    q = _parts(w)
    if len(q) == 2 and q[0][0] == q[1][0] == 1 and q[0][1] == 4 and q[1][1] == 2 and re.search(r'true or false', w.text) and re.search(r'\bis (?:smaller|less) than\b', w.text): return w.no and w.answer.casefold().startswith('true')
    if len(q) == 2 and q[0][0] == q[1][0] == 1 and q[0][1] != q[1][1] and re.search(r'\bwhich|\bwho', w.text):
        small = bool(re.search(r'\b(?:smaller|less|smallest)\b', w.text))
        slip, other = (2, 4) if small else (4, 2)
        who = {unit: name for _, unit, name in q}
        return _names(w, slip, who[slip]) and not _names(w, other, who[other])
    cut = re.search(r'\b(\d|four|two) (?:equal )?(?:shares|parts|pieces) (?:instead of|and not|rather than) (\d|four|two)\b', w.text)
    return bool(cut) and bool(re.search(r'bigger or smaller|smaller or bigger', w.text)) and _COUNT.get(cut[1], cut[1]) in (4, '4') and w.more and not w.less
