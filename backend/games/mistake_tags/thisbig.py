"""THIS Big: how long is an inch, a foot, a meter, and how long are real things. Every rule reads the lengths, with their units, from the problem."""
import re

from backend.games.mistakes import rule

_SIZE = {'inch': 1.0, 'foot': 12.0, 'yard': 36.0, 'centimeter': 1 / 2.54, 'meter': 39.37}
_UNIT = {'inches': 'inch', 'inch': 'inch', 'in.': 'inch', 'in': 'inch', 'feet': 'foot', 'foot': 'foot', 'ft': 'foot', 'yards': 'yard', 'yard': 'yard', 'yd': 'yard',
         'centimeters': 'centimeter', 'centimeter': 'centimeter', 'centimetres': 'centimeter', 'centimetre': 'centimeter', 'cm': 'centimeter', 'meters': 'meter', 'meter': 'meter', 'metres': 'meter', 'metre': 'meter', 'm': 'meter'}
_LENGTH = re.compile(r'(?<![\d./])(\d+(?:\.\d+)?)[ -]?(inches|inch|in\.|in(?=$|[?!,;)])|feet|foot|ft|yards?|yd|centimet(?:er|re)s?|cm|met(?:er|re)s?|m)(?![a-z])')
_PICTURE = re.compile(r'\b(?:picture|photo|photograph|drawing|drawn|draws|drew|poster|worksheet|on (?:the|this|her|his|your) page|on paper|in (?:the|a|her|his|this|your|my) (?:book|story|magazine|story ?book|picture ?book))\b')


def lengths(text):
    """[(number, unit, inches)] for every length with a unit."""
    return [(float(n), _UNIT[u], float(n) * _SIZE[_UNIT[u]]) for n, u in _LENGTH.findall(text)]


def one(text):
    found = lengths(text)
    return found[0] if len(found) == 1 else None


def times(a, b):
    return max(a, b) / min(a, b) if min(a, b) > 0 else 0


def key(w):
    return one(w.answer.casefold())


@rule('has_no_sense_of_unit_sizes')
def _(w):
    """1 foot for a paper clip that is 1 inch: the same number, and a unit of quite another size."""
    kid, right = one(w.words), key(w)
    if not kid:   # only a unit: `foot`, for a paper clip that is 1 inch, or `inches` to measure a hallway
        mine, best = _UNIT.get(w.words.strip(' .')), right[1] if right else _UNIT.get(w.answer.casefold().strip(' .'))
        asked = {_UNIT[u] for u in re.findall(r'(?<![a-z])(inches|inch|feet|foot|yards?|centimeters?|meters?)(?![a-z])', w.text)}
        return bool(mine and best) and asked == {mine, best} and times(_SIZE[mine], _SIZE[best]) >= 2 and not _PICTURE.search(w.text) and not re.search(r'\bwhich is\b.*\b(?:long|short|tall|great|small|big)(?:er|est)\b', w.text)
    return bool(kid and right) and not _PICTURE.search(w.text) and kid[0] == right[0] and kid[1] != right[1] and times(kid[2], right[2]) >= 2 and kid in lengths(w.text) and not re.search(r'\bwhich\b.*\b(?:long|short|tall|great|small)(?:er|est)\b', w.text)


def picked(w, found):
    """Which of the lengths in the problem did the child choose? By the length itself, or by the one thing or person it belongs to."""
    kid = one(w.words)
    if kid:
        return kid if kid in found else None
    word = re.sub(r"^(?:the|a|an|it is|it's|its) |'s\b|[.!]", '', w.words).strip()
    if not word or lengths(w.words) or not re.search('[a-z]', word):
        return None
    owners = [part for part in re.split(r'[.;?]|, | and (?=[^.]*\d)', w.text) if lengths(part)]
    mine = [part for part in owners if re.search(rf'\b{re.escape(word)}\b', part)]
    return one(mine[0]) if len(mine) == 1 and len(owners) == len(found) else None


@rule('bigger_number_is_longer')
def _(w):
    """9 inches against 2 feet: the child goes by 9 and 2 alone. Silent when the units are the same or the two lengths are nearly alike."""
    found = lengths(w.text)
    if len(found) < 2 or len({u for _, u, _ in found}) < 2 or len({n for n, _, _ in found}) != len(found) or re.search(r'how (?:much|many)|altogether|in all|\bmake\b|\bequal', w.text):
        return False
    if len(found) == 2:
        (a, _, x), (b, _, y) = found
        if times(x, y) < 1.2 or (a > b) == (x > y):
            return False
        sign = re.fullmatch(r'\s*(?:[\w. ]*\s)?([<>])(?:\s[\w. ]*)?\s*', w.words)
        if sign and not re.search(r'\blonger|shorter\b', w.words):
            return sign[1] == ('>' if a > b else '<')
        says = re.search(r'\bis (?:a |an |the )?.*?\b(longer|taller|bigger|shorter|smaller) than\b', w.text)
        if says and not re.search(r'\bwhich\b|\bwho|\bwhose\b', w.text) and (w.yes or w.no):
            up = says[1] in ('longer', 'taller', 'bigger')
            return w.yes == ((a > b) == up) and (w.yes or w.no)
    ask = re.search(r'\b(longer|longest|taller|tallest|greater|greatest|farther|farthest|shorter|shortest|smaller|smallest)\b', w.text)
    kid = picked(w, found)
    if not ask or not kid or not re.search(r'\bwhich\b|\bwho|\bwhose\b|\bpick\b|\bcircle\b|\bchoose\b|\bname\b', w.text):
        return False
    best = min if ask[1].startswith(('short', 'small')) else max
    true = best(found, key=lambda q: q[2])
    others = [q for q in found if q is not true]
    return kid == best(found, key=lambda q: q[0]) and kid != true and all(times(q[2], true[2]) >= 1.2 for q in others)


def in_the_picture(w):
    """The one length that a sentence gives for the picture, when the problem also asks for the real thing."""
    if not re.search(r'\breal\b|\breally\b|\bactual|in real life', w.text):
        return None
    told = [one(part) for part in re.split(r'(?<=[a-z0-9])[.;!?:](?:\s|$)|, but ', w.text) if _PICTURE.search(part) and len(lengths(part)) == 1]
    return told[0] if len(told) == 1 else None


@rule('measures_the_picture')
def _(w):
    kid, right, seen = one(w.words), key(w), in_the_picture(w)
    if not seen or not right or times(seen[2], right[2]) < 2:
        return False
    if not kid and w.k is not None and re.fullmatch(r'[\d.]+', w.words.strip()):   # only a number: then the question must name the unit of the picture
        asked = re.search(r'how many (\w+)', w.text)
        return bool(asked) and _UNIT.get(asked[1]) == seen[1] and float(w.k) == seen[0]
    return bool(kid) and kid[:2] == seen[:2]


@rule('estimates_far_off')
def _(w):
    """7 feet or 70 inches for a pencil. Never for the size of the picture: that is another mistake."""
    kid, right, seen = one(w.words), key(w), in_the_picture(w)
    if not kid or not right or not re.search(r'\babout\b|\bestimate|\bbest guess\b|\bclosest\b|\breasonable\b|\breal\b|how (?:long|tall|wide|high)', w.text) or re.search(r'\b(?:from|starts?|ends?|mark|ruler shows|cut|left|altogether|together|than)\b', w.text):
        return False
    if not seen and re.search(r'\breal\b|\breally\b|\bactual', w.text): return False   # a picture may be printed beside it: then it can be either mistake
    return times(kid[2], right[2]) >= 2.5 and not (seen and kid[:2] == seen[:2])
