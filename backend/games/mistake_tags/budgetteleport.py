"""Budget Teleport: congruent after slides, turns and flips (8.G.A.2), and how a move is described exactly."""
import re

from backend.games.mistakes import rule

_FLIP, _TURN, _SLIDE = r'reflect|\bflip|mirror', r'rotat|\bturn', r'translat|\bslid|\bshift|\bmoved?\b|\bmoves\b'
_WAY = r'right|left|up|down'


def _names(text):
    """Which rigid motions a text names."""
    return {name for name, words in (('flip', _FLIP), ('turn', _TURN), ('slide', _SLIDE)) if re.search(words, text)}


@rule('turns_when_it_needs_a_flip')
def _(w):
    key, said = _names(w.answer.casefold()), _names(w.words)
    # a half turn is also a flip over a point, or two flips one after the other: that is right, so nothing is said
    if re.search(r'\bnot\b|\bor\b|n\'t\b|origin|\bpoint\b|\btwo\b|\btwice\b|\bboth\b|\bthen\b|\band\b', w.words): return False
    return (key, said) in (({'flip'}, {'turn'}), ({'turn'}, {'flip'}))


@rule('mirror_image_is_another_shape')
def _(w):
    if 'congruent' not in w.text or not re.search(_FLIP + r'|\bturn(?:s|ed)? (?:[a-z]+ ){0,3}over\b(?! (?:the )?point)|\bbackwards?\b|\bother way\b', w.text) or re.search(r'\bnot\b|n\'t\b|dilat|enlarg|shr[iu]nk|stretch|scal|\bdoubl|\btwice\b|\bhalf\b|bigger|smaller|larger', w.text): return False
    if w.answer and not re.match(r'(?:yes|true|congruent|they are)\b', w.answer.casefold()): return False
    if re.search(r'\b(?:size|bigger|smaller|longer|shorter|sides|angles?)\b', w.words): return False
    return w.no or bool(re.match(r'not congruent\b', w.words))


def _exact(text): return bool(re.search(r'\d|axis|line [a-z]\b|y ?= ?x', text))


@rule('vague_or_wrong_line')
def _(w):
    key = w.answer.casefold()
    if re.search(r'\b(?:enough|exact(?:ly)?|precise(?:ly)?)\b', w.text) and not _exact(w.text) and _names(w.text): return w.yes and bool(re.match(r'no\b', key))   # is "reflect it" enough? yes
    axis = [re.fullmatch(r'(?:the )?([xy])[- ]?axis\.?', text.strip()) for text in (key, w.words)]
    if all(axis) and 'flip' in _names(w.text): return axis[0][1] != axis[1][1]
    if not _exact(key): return False
    if not _exact(w.words): return bool(_names(w.words)) and (not _names(key) or bool(_names(w.words) & _names(key)))
    lines = [re.findall(r'\b([xy])[- ]?axis', text) for text in (key, w.words)]
    return _names(w.words) == {'flip'} and all(len(set(x)) == 1 for x in lines) and lines[0][0] != lines[1][0]


def _vector(text):
    """`3 units right and 2 up` or `up 4` as (3, 2) or (0, 4). None when a direction has no number, or comes twice."""
    text = re.sub(r'\b(?:units?|squares?|spaces?|places?|boxes|to the|by)\b', ' ', text.casefold())
    found = [(way, int(n)) for n, way in re.findall(rf'(?<![\d.(,])(\d+) *({_WAY})\b', text)] or [(way, int(n)) for way, n in re.findall(rf'\b({_WAY}) *(\d+)(?![\d.])', text)]
    ways = [way for way, _ in found]
    if not found or len(ways) != len(re.findall(rf'\b(?:{_WAY})\b', text)) or len({way in ('up', 'down') for way in ways}) != len(ways): return None
    out = [0, 0]
    for way, n in found: out[way in ('up', 'down')] = n if way in ('right', 'up') else -n
    return tuple(out)


def _gap(move, size):
    """The space between a figure and its image. None when they touch or overlap, or when the figure is so narrow that one less is only a slip in counting."""
    return abs(move) - size if abs(move) > size > 1 else None


def _one_way(w):
    """Only a number is asked: `how many units to the right?`, `the translation is __ units up`. Corners, or edges such as `from x = 2 to x = 5`."""
    said, right = ([int(n) for n in re.findall(r'\d+', text)] for text in (w.words, w.answer.casefold()))
    if len(said) != 1 or len(right) != 1 or not re.search(_SLIDE + r'|\bmotion', w.text): return False
    edges = re.findall(r'\b([xy]) ?= ?(-?\d+)', w.text); spots = [(int(x), int(y)) for x, y in re.findall(r'\( ?(-?\d+) ?, ?(-?\d+) ?\)', w.text)]
    if len(edges) == 4 and len({axis for axis, _ in edges}) == 1 and not spots:
        a, b, c, d = (int(n) for _, n in edges)
        return b - a == d - c and right[0] == abs(c - a) and said[0] == _gap(c - a, abs(b - a))
    half = len(spots) // 2
    if half < 3 or len(spots) != 2 * half: return False
    old, new = spots[:half], spots[half:]; moves = {(b[0] - a[0], b[1] - a[1]) for a, b in zip(old, new)}
    if len(moves) != 1: return False
    for i, move in enumerate(next(iter(moves))):
        if move and right[0] == abs(move) and said[0] == _gap(move, max(p[i] for p in old) - min(p[i] for p in old)): return bool(re.search((r'right|left|horizontal', r'\bup\b|down|vertical')[i], w.text + ' ' + w.words))
    return False


@rule('measures_the_space_between')
def _(w):
    if _one_way(w): return True
    spots = [(int(x), int(y)) for x, y in re.findall(r'\( ?(-?\d+) ?, ?(-?\d+) ?\)', w.text)]
    half = len(spots) // 2
    said = _vector(w.words)
    if said is None or half < 3 or len(spots) != 2 * half: return False
    old, new = spots[:half], spots[half:]
    moves = {(b[0] - a[0], b[1] - a[1]) for a, b in zip(old, new)}
    if len(moves) != 1: return False
    move, between = next(iter(moves)), []
    if w.answer and _vector(w.answer) not in (None, move): return False
    for i in (0, 1):
        size = max(p[i] for p in old) - min(p[i] for p in old)
        # a figure that is 1 wide: then one less can also be a slip in counting
        between.append(move[i] - (size if move[i] > 0 else -size) if abs(move[i]) >= size > 1 else move[i])
    return said != move and all(s in (b, m) for s, b, m in zip(said, between, move))
