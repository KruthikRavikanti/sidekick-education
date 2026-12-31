"""Prickle Park (K.G.B.4): how many sides or corners a named shape has, and what two shapes have in common or not."""
import re

from backend.games.mistakes import rule

_SIDES = {'triangle': 3, 'square': 4, 'rectangle': 4, 'rhombus': 4, 'trapezoid': 4, 'pentagon': 5, 'hexagon': 6}
_COLOR = r'\b(?:red|blue|green|yellow|orange|purple|pink|black|white|brown|grey|gray|colou?rs?|big|bigger|biggest|small|smaller|little|tiny|huge|size|sizes)\b'
_SHAPE = r'\b(?:sides?|corners?|points?|pointy|vertices|vertex|edges?|round|curved?|straight|long|longer|short|shorter|tall|taller|wide|wider|thin|equal|lengths?|angles?|roll|rolls|\d+|three|four|five|six)\b'


def _names(w):
    """The shapes in the problem, in order, each one once."""
    return list(dict.fromkeys(re.findall(r'\b(triangle|square|rectangle|rhombus|trapezoid|pentagon|hexagon|circle)s?\b', w.text)))


def _count(w):
    """How many sides or corners the one shape in the problem has, or None when something else is asked."""
    names, side, corner = _names(w), re.search(r'\bsides?\b', w.text), re.search(r'\b(?:corners?|vertices|vertex)\b', w.text)
    if len(names) != 1 or names[0] not in _SIDES or bool(side) == bool(corner): return None
    if not re.search(r'how many|count|\bhas _+|\bnumber of\b', w.text) or re.search(r'\d|\b(?:two|three|four|five|six|both|together|equal|same|long|short|more|less|fewer|half|cut)\b', w.text): return None
    return _SIDES[names[0]] if w.right in (None, _SIDES[names[0]]) else None


# 5 for a hexagon or 6 for a pentagon can also be a mix up of two names, so nothing is said there
@rule('counts_one_twice')
def _(w): n = _count(w); return n in (3, 4, 6) and w.k == n + 1
@rule('leaves_one_side_out')
def _(w): n = _count(w); return n in (3, 4) and w.k == n - 1


def _two(w):
    """'alike' or 'different' when the problem compares two shapes, else None."""
    if len(_names(w)) != 2: return None
    alike, other = re.search(r'\b(?:alike|the same|in common)\b', w.text), re.search(r'\b(?:different|difference|differ)\b', w.text)
    return None if bool(alike) == bool(other) else 'alike' if alike else 'different'


def _same_or_not(w):
    """`Are a square and a long rectangle just the same shape?` yes, or `Are they different?` no, when both have the same number of sides and the key says that they are not the same."""
    found = re.findall(r'\b(triangle|square|rectangle|rhombus|trapezoid)s?\b', w.text); key = w.answer.casefold()
    if len(found) != 2 or _SIDES[found[0]] != _SIDES[found[1]] or re.search(_COLOR, w.text) or re.search(r'\bnot\b|n\'t\b|\bturn', w.text): return False
    if not re.fullmatch(r'(?:yes|no|true|false)\b[^a-z]*', w.words): return False
    same, other = re.search(r'\b(?:are|is)\b[^.?]*\b(?:the same|alike)\b', w.text), re.search(r'\b(?:are|is)\b[^.?]*\bdifferent\b', w.text)
    if bool(same) == bool(other) or re.search(r'the same (?:number|amount)|same (?:number|amount)', w.text): return False
    return bool(re.match(r'no\b|false\b', key)) and w.yes if same else bool(re.match(r'yes\b|true\b', key)) and w.no


@rule('compares_color_or_size')
def _(w): return bool(_two(w) and re.search(_COLOR, w.words)) and not re.search(_SHAPE, w.words) and not re.search(_COLOR, w.answer.casefold())


@rule('same_number_so_same_shape')
def _(w):
    if _same_or_not(w): return True
    if _two(w) != 'different' or set(_names(w)) != {'square', 'rectangle'}: return False
    if re.search(r'\b(?:long|longer|short|shorter|equal|even|lengths?|size|big|bigger|small|smaller|tall|taller|wide|wider|stretched|thin|only|but|all)\b|sides? (?:are |is )?(?:the )?same|same sides?', w.words): return False
    return bool(re.search(r'\bnot different\b|\bno difference\b|^nothing\b|^none\b|\b(?:they are|they\'re|are|look) (?:just |both )?the same\b|\bboth (?:have |has |got )?(?:4|four) (?:sides?|corners?)\b', w.words))
