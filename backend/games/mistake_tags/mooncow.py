"""Moon Cow (2.G.A.1): which name goes with which number of sides, and how many faces a solid has when some of them hide."""
import re

from backend.games.mistakes import rule

_COUNT = {'three': 3, 'four': 4, 'five': 5, 'six': 6, '3': 3, '4': 4, '5': 5, '6': 6}
_SHAPE = r'\b(?:triangle|quadrilateral|square|rectangle|rhombus|parallelogram|trapezoid|pentagon|hexagon|octagon|heptagon|polygon|cube|circle|diamond|kite)s?\b'
_THING = r'\b(?:house|home|barn|roof|arrow|tent|crown|star|stop sign|sign|honeycomb|nut|bolt|envelope|block|box|dice|die|plate|slice|door|window|picture frame|book)\b'
_FACES = {'cube': (6, 4), 'rectangular prism': (6, 4), 'square pyramid': (5, 4), 'triangular prism': (5, 3)}


def _sides(w):
    """The one number of sides, angles or corners that a flat shape in the problem has, or None."""
    if re.search(r'\b(?:cube|faces?|solid|prism|pyramid|3-?d|equal|same length|long|short|together|both|each|two shapes|not)\b', w.text): return None
    found = {_COUNT[n] for n in re.findall(r'\b(three|four|five|six|3|4|5|6)\s+(?:straight |closed )?(?:sides?|angles?|corners?|vertices)\b', w.text)}
    return found.pop() if len(found) == 1 else None


def _asks_name(w):
    return bool(re.search(r"\bcall(?:ed)?\b|\bname\b|\b(?:what|which) (?:kind of |type of )?(?:flat |2d )?(?:shape|polygon)\b|\bwhat (?:am i|is it|shape)\b|\b(?:is|are|make|makes) an? _+|\bwho am i\b", w.text))


def _named(text):
    return {name.rstrip('s') for name in re.findall(_SHAPE, text)}


# a hexagon for 5 sides: the number stands in the problem, so nothing was miscounted. Without a number ("What shape is this?") it could be a miscount, so nothing is said
@rule('mixes_up_pentagon_and_hexagon')
def _(w):
    said = _named(w.words)
    if re.search(r'\bhexagon\D{1,25}\b(?:5|five)\b', w.words) and re.search(r'\bpentagon\D{1,25}\b(?:6|six)\b', w.words):
        return not re.search(r'\bhexagon\D{1,25}\b(?:6|six)\b|\bpentagon\D{1,25}\b(?:5|five)\b', w.words)
    asked = re.search(r'\bhow many (?:straight )?(?:sides?|angles?|corners?|vertices)\b[^.?!]*\b(pentagon|hexagon)s?\b', w.text)
    if asked:   # only the word is there, no picture that could be miscounted
        return not re.search(r'\b(?:this|these|picture|draw|drawn|shown|below|look|both|and|or|more|fewer)\b|\d', w.text) and w.k == (6 if asked[1] == 'pentagon' else 5)
    claim = re.search(r'\b(pentagon|hexagon) has (5|6|five|six) (?:straight )?(?:sides|angles|corners|vertices)\b', w.text)
    if claim and re.search(r'\btrue\b|\bright\b|\bcorrect\b', w.text): return w.yes and _COUNT[claim[2]] == (6 if claim[1] == 'pentagon' else 5)
    n = _sides(w)
    if n not in (5, 6) or not _asks_name(w) or _named(w.text) & {'pentagon', 'hexagon'} or re.search(r'\bnot\b', w.words): return False
    return said == {'hexagon' if n == 5 else 'pentagon'}


@rule('names_by_look')
def _(w):
    if not _asks_name(w) or re.search(r'\blooks? like\b|\breal|\bthings?\b|\bobjects?\b|\bfind\b', w.text) or _named(w.words) or re.search(_THING, w.answer.casefold()): return False
    return bool(_sides(w) and re.search(_THING, w.words))


@rule('hidden_faces_left_out')
def _(w):
    names = [name for name in _FACES if re.search(rf'\b{name}s?\b', w.text)]
    if re.search(r'\bis a cube\b[^?]*\bhow many (?:flat )?(?:sides|faces)\b[^?]*\b(?:it|the cube|the die)\b', w.text) and not re.search(r'\b(?:see|seen|two|both|cubes)\b|\d', w.text): return w.right in (None, 6) and w.k in {4, 3}
    one_each = re.search(r'\b(?:every|each|all the|all) faces? of (?:a|an|the|her|his|one) (?:[a-z]+ )?(cube|box)\b[^?]*\bhow many (?!faces)[a-z]+', w.text)   # a sticker on every face of a cube: how many stickers?
    if one_each and w.right == 6 and not re.search(r'\b(?:two|both|cubes|boxes|same|open|lid|except|but)\b|\d', w.text): return w.k in {4, 3}
    if names == ['cube'] and re.search(r'\bhow many (?:flat |square )?faces does (?:the|this|a) cube have (?:in all|altogether|in total)\b', w.text) and not re.search(r'\b(?:see|seen|visible|hidden|two|both|cubes)\b|\d', w.text): return w.right in (None, 6) and w.k in {4, 3}
    if len(names) != 1 or not re.search(r'\bhow many\b[^.?!]*\bfaces\b|\bnumber of faces\b|\bhas _+ (?:\w+ )?faces\b|\bcount the faces\b|\bfaces\b[^.?!]*\bhow many\b', w.text): return False
    if re.search(r'\b(?:see|seen|visible|show|shows|hidden|hide|picture|painted|two|both|cubes|together|more|fewer|triangular faces|triangle faces|rectangular faces|edges|vertices|corners|each face|sides)\b', w.text) or re.search(r'\d', w.text): return False
    if names[0] == 'square pyramid' and re.search(r'\bsquare faces\b', w.text) or names[0] == 'triangular prism' and re.search(r'\bsquare faces\b', w.text): return False
    every, around = _FACES[names[0]]
    return w.right in (None, every) and w.k is not None and w.k in {around, 3 if names[0] in ('cube', 'rectangular prism') else around}   # 5 on a cube can be one face forgotten while counting
