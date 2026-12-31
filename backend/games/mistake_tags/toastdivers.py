"""Belly Flop Toast: shapes that join make a new shape, and solids are not called by their front. Read from the names in the problem and in the answer."""
import re

from backend.games.mistakes import rule

_COUNT = {'two': 2, 'three': 3, 'five': 5, 'six': 6, '2': 2, '3': 3, '5': 5, '6': 6}   # 1, 4 and 9 squares can make a square
_TALK = r'(?:it is |it makes |they make |that makes |you get |makes |make )?(?:just )?(?:a |an |one )?(?:new )?(?:really )?(?:(?:big|bigger|large|larger|giant|huge)(?: |,? ))*'
_LOOK = {'cone': {'triangle'}, 'cylinder': {'rectangle', 'circle'}, 'cube': {'square'}, 'sphere': {'circle'}, 'box': {'rectangle'}, 'pyramid': {'triangle'}}
_SAME = [(r'rectangular prisms?|cuboids?|boxes|box', 'box'), (r'cylinders?|cans?', 'cylinder'), (r'spheres?|balls?', 'sphere'), (r'cones?', 'cone'), (r'cubes?', 'cube'), (r'pyramids?', 'pyramid'),
         (r'triangles?', 'triangle'), (r'rectangles?', 'rectangle'), (r'squares?', 'square'), (r'circles?', 'circle')]
_NAME = re.compile('|'.join(rf'\b(?:{words})\b' for words, _ in _SAME))


def _names(text):
    plain = re.sub(r'\([^)]*\)', ' ', text.casefold())
    return [next(name for words, name in _SAME if re.fullmatch(words, hit)) for hit in _NAME.findall(plain)]


@rule('does_not_see_smaller_shapes')
def _(w):
    asks = re.search(r'how many (?:small |smaller |little )?(?:squares|triangles|rectangles|shapes)\b.*\b(?:make|makes|in|inside|fill|see)\b', w.text)
    whole = re.search(r'\bwhat (?:two |2 |three |3 |smaller |small )*shapes (?:make|are in|do you see in|make up) (?:the|this) (square|rectangle|triangle|circle|hexagon)\b', w.text)
    if whole: return bool(re.fullmatch(rf'(?:it is |it\'s )?(?:just |only )?(?:a |one |1 |the )?{whole[1]}\.?', w.words)) and whole[1] not in w.answer.casefold()
    return bool(asks) and w.right is not None and w.right > 1 and bool(re.fullmatch(r'(?:just |only )?(?:0|1|one|none|zero)\.?', w.words))


@rule('two_make_a_bigger_same')
def _(w):
    claim = re.search(r'\b(?:two|three|five|six|[2356]) (?:small )?squares\b[^.?]*\bmakes? a (?:new )?(?:big|bigger|large|larger) square\b', w.text)
    if claim and re.search(r'\btrue\b|\bright\b|\bcorrect\b', w.text): return w.yes and not re.search(r"\bnot\b|n't", w.text)
    built = re.search(r'\bmade (?:from|of|with) (?:two|2) (?:[a-z]+ )?(triangle|trapezoid|rhombus|square)s\b[^?]*\bwhat (?:is|shape is) the (?:big|new|whole) (?:shape|one)\b', w.text)
    if built and w.answer and built[1] not in w.answer.casefold(): return bool(re.fullmatch(rf'(?:it is )?(?:a |an |one )?(?:(?:big|bigger|large|larger|giant|huge) )?{built[1]}\.?', w.words))
    joined = re.search(r'\b(?:two|2) (?:of the )?(?:small |same |equal |red |green |blue |yellow )*(triangle|trapezoid|rhombus|rectangle|square)s?\b', w.text)
    if joined and re.search(r'\b(?:put|join|slide|push|tape)\b[^.?]*\btogether\b', w.text) and re.search(r'\bwhat (?:new |big |bigger )?shape\b', w.text) and w.answer and joined[1] not in w.answer.casefold():
        return bool(re.fullmatch(rf'(?:it is |it makes |they make |you get )?(?:a |an |one )?(?:really )?(?:big|bigger|large|larger|giant|huge) {joined[1]}\.?', w.words))
    if not re.search(r'\bwhat\b[^?.]*\bshape', w.text) or re.search(r'corner to corner|cut|fold|row of|rows|how many', w.text): return False
    found = re.findall(r'\b(two|three|five|six|[2356]) (?:(?:small|same|equal|little|identical|same-size) )*(squares|half circles|half-circles)\b', w.text)
    if len(found) != 1 or len(re.findall(r'\b(?:triangle|rectangle|circle|square)s?\b', w.text)) != 1: return False
    count, shape = _COUNT[found[0][0]], 'square' if found[0][1] == 'squares' else 'half[- ]circle'
    if shape != 'square' and count != 2: return False
    return not re.search(rf'\b{shape}\b', w.answer.casefold()) and bool(re.fullmatch(rf'{_TALK}{shape}(?: shape)?\.?', w.words))


@rule('a_tower_has_no_parts')
def _(w):
    if re.search(r'\bhow many (?:solids?|solid shapes|shapes)\b[^?]*\b(?:rocket|tower|castle|house|building|snowman|robot)\b', w.text) and w.right is not None and w.right > 1: return w.k in {0, 1}
    if not re.search(r'\b(?:solids?|3-?d|three-dimensional|cubes?|cones?|cylinders?|pyramids?|prisms?|spheres?)\b', w.text) or len(_names(w.answer)) < 2: return False
    return bool(re.fullmatch(r'(?:it is |it\'s )?(?:just |only )?(?:a |an |the )?(?:tower|castle|rocket|building|house|lighthouse|castle tower)\.?', w.words))


@rule('flat_names_for_solids')
def _(w):
    asked = re.split(r'(?<=[.!]) ', w.text)[-1]; named = re.search(r'\bsolids?\b[^?]*\b(?:called|named)\b|\bname (?:of )?(?:the|this) solid\b|\b(?:what|which) (?:new )?solid\b', asked)   # "It has 6 flat faces. What is this solid called?" asks for the solid
    if not named and re.search(r'\bflat|\bfaces?\b|\bfront\b|\bsides?\b|\bbottom\b|\bshadow|\btrace|\blooks? (?:like )?from|\bshape is the\b|\b2-?d\b|how many', w.text): return False
    real, said = _names(w.answer), _names(w.words)
    if not real or len(real) != len(said) or any(name not in _LOOK for name in real): return False
    if all(name in _LOOK for name in said): return False
    left = list(real)
    for name in sorted(said, key=lambda n: n not in _LOOK):   # the solids that are named right first, then the flat names
        match = next((solid for solid in left if solid == name or name in _LOOK[solid]), None)
        if match is None: return False
        left.remove(match)
    return True
