"""Rules for The Long Arm of Lou (8.G.B.8): the two legs between two points, and the straight distance."""
import re

from backend.games.mistakes import F, rule

_N = r'-? ?\d+(?:\.\d+)?'
_POINT = rf'\(\s*({_N})\s*,\s*({_N})\s*\)'


def _value(text): return F(text.replace(' ', ''))


def _ends(w):
    """The two points of the problem, when there are exactly two."""
    found = [(_value(x), _value(y)) for x, y in re.findall(_POINT, w.text)]
    return found if len(found) == 2 and found[0] != found[1] else None


def _numbers(text): return [abs(_value(v)) for v in re.findall(r'(?<![\w.√^²])(\d+(?:\.\d+)?)(?![\d²^])', re.sub(r'√ ?\d+', ' ', str(text)))]


def _legs(w, make):
    """The child gives the two legs, or the one that was asked for, exactly as `make(from, to)` makes them. The answer key has to give the real ones."""
    ends = _ends(w)
    if not ends or re.search(r'\b(?:midpoint|slope|area|perimeter)\b', w.text): return False
    real, made = [abs(a - b) for a, b in zip(*ends)], [make(a, b) for a, b in zip(*ends)]; right, said = _numbers(w.answer), _numbers(w.words)
    there = [abs(v) for p in ends for v in p]   # (-4, -6) to (2, 3) as 2 and 3: maybe just the second point, copied. One slipped leg must be a number that does not stand in the points
    if len(right) == 2 and right in (real, real[::-1]) and len(said) == 2:
        return said == (made if right == real else made[::-1]) and any(m != r and m not in there for m, r in zip(made, real))
    if len(right) == 1 and len(said) == 1:   # only one of them is asked for
        flat, tall = re.search(r'\bhorizontal|\bleft\b|\bright (?!triangle|angle)|\balong\b|\bacross\b|\bside to side\b', w.text), re.search(r'\bvertical|\bup\b|\bdown\b', w.text)
        i = 0 if flat and not tall else 1 if tall and not flat else None
        if i is None and not flat and not tall and 0 in real: i = 0 if real[1] == 0 else 1   # two points on one line
        return i is not None and right[0] == real[i] and made[i] != real[i] and said[0] == made[i] and said[0] not in [abs(p[i]) for p in ends]   # a number that stands there on the same axis may just be copied
    return False


@rule('counts_points_not_spaces')
def _(w): return _legs(w, lambda a, b: abs(a - b) + 1)


@rule('drops_the_minus')
def _(w): return _legs(w, lambda a, b: abs(abs(a) - abs(b)))


def _one(text):
    """The one number a child or a key gives for a distance: 25, `25 units`, `d = 25`. Not √25."""
    text = str(text).casefold()
    if '√' in text or 'sqrt' in text or 'root' in text: return None
    found = re.findall(r'\d+(?:\.\d+)?', text.split('=')[-1]); return F(found[0]) if len(found) == 1 else None


def _far(w):
    ends = _ends(w)
    if not ends or w.right is None and not re.search(r'\bdistance\b|\bhow far\b|\bhypotenuse\b|\blength\b|\bhow long\b|\bapart\b', w.text): return None
    a, b = (abs(p - q) for p, q in zip(*ends)); right = _one(w.answer)
    if right is None and re.search(r'\b(?:streets?|roads?|avenues?|sidewalks?|blocks?|walk\w*|driv\w*|rid(?:e|es|ing)|bik\w*|along|grid ?lines?|taxi\w*|horizontally|vertically)\b', w.text): return None   # along the streets both legs are the way
    if right is None and not re.search(r'\bdistance\b|\bhow far\b|\bhypotenuse\b|\blength\b|\bhow long\b|\bapart\b', w.text): return None   # only two points and no key that shows what is asked
    if not a or not b or (right is not None and abs(float(right) ** 2 - float(a * a + b * b)) > 0.06 * float(right) + 0.01): return None   # the key does not ask for the straight distance
    return a, b


@rule('adds_the_legs')
def _(w): q = _far(w); return bool(q) and _one(w.words) == q[0] + q[1]


@rule('forgets_the_square_root')
def _(w): q = _far(w); return bool(q) and _one(w.words) == q[0] * q[0] + q[1] * q[1] > 1
