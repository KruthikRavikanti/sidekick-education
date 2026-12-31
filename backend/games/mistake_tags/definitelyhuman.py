"""Rules for Definitely Human (8.SP.A.1): which dot is the outlier, and what kind of association two changes make."""
import re

from backend.games.mistakes import F, rule

_POINT = r'\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)'
_NONE = r"^\s*(?:none|no|nope|no outliers?|there (?:is|are) (?:no|none|not)(?: (?:an? )?outliers?)?|there (?:isn't|aren't)(?: (?:one|any|an outlier|any outliers))?|it (?:has|does not have) (?:no|any)(?: outliers?)?)\s*[.!]?\s*$"


def _points(text): return [(F(x), F(y)) for x, y in re.findall(_POINT, text)]


@rule('ignores_the_outlier')
def _(w):
    there, told = _points(w.text), _points(w.answer)
    if 'outlier' in w.text and not there and re.search(r'\b(?:one (?:dot |point |of them )?(?:does not|doesn\'t|is far|lies far))\b', w.text): return bool(re.search(_NONE, w.words) and re.search(r'^\s*yes\b', w.answer.casefold()))   # nine follow the pattern and one does not
    if 'outlier' not in w.text or len(there) < 4 or len(told) != 1 or told[0] not in there: return False
    return not re.search(rf'\bis (?:the point )?{_POINT}', w.text) and bool(re.search(_NONE, w.words))


@rule('biggest_is_the_outlier')
def _(w):
    if 'outlier' not in w.text: return False
    there, told, said = _points(w.text), _points(w.answer), _points(w.kid)
    claim = re.search(rf'(?:the point |point )?{_POINT} is (?:an|the) outlier', re.sub(rf'\bis (?:the point |point )?({_POINT}) (an|the) outlier', r'\1 is \4 outlier', w.text))   # true or false: (10, 100) is an outlier. It is the highest dot, on the line of the others
    if claim: q = F(claim[1]), F(claim[2]); return bool(w.yes and re.search(r'^\s*(?:no|false|not)\b', w.answer.casefold())) and len(there) > 2 and all(q[1] > p[1] for p in there if p != q)
    no = bool(re.search(r'^\s*(?:no\b|none\b|there (?:is|are) (?:no|none|not)\b|false\b)', w.answer.casefold()))
    if len(there) < 4:   # is the biggest always one?
        always = re.search(r'\b(?:highest|greatest|largest|biggest)\b', w.text) and re.search(r'\b(?:always|must|has to|automatically)\b', w.text)
        return bool(always and no and w.yes and not there)
    tops = [p for p in there if p[1] == max(q[1] for q in there)]
    return len(said) == 1 and len(tops) == 1 and said[0] == tops[0] and (len(told) == 1 and told[0] in there and told[0] != said[0] or no and not told)


def _kind(text):
    found = {word for word in ('positive', 'negative') if re.search(rf'\b{word}(?:ly)?\b', text)}
    return found.pop() if len(found) == 1 and not re.search(r"\bnot\b|n't\b|\bnone\b|\bnonlinear\b", text) else None


@rule('weak_is_not_none')
def _(w):
    loose = re.search(r'\b(?:loose(?:ly)?|weak(?:ly)?|rough(?:ly)?|scattered|spread out|spread apart|generally|tend(?:s|ed)? to|not (?:tightly|close|perfectly|exactly))\b', w.text)
    way = re.search(r'\b(?:down(?:ward|wards)?|up(?:ward|wards)?|rises?|rising|falls?|falling|increas\w+|decreas\w+|climbs?|climbing|drops?|dropping)\b', w.text)
    said = re.search(r'^\s*(?:none|(?:there (?:is|was) |it (?:has|shows) |i see )?no (?:association|correlation|relationship|pattern)|no)\s*[.!]?\s*$', w.words)
    return bool(loose and way and said) and _kind(w.answer.casefold()) is not None


_DOWN = r'decreas\w*|fall(?:s|ing)?|fell|goes down|go down|going down|went down|drop(?:s|ped|ping)?|declin\w*|fewer|less|shrink(?:s|ing)?'
_UP = r'increas\w*|ris(?:es?|ing)|rose|goes up|go up|going up|went up|climb(?:s|ed|ing)?|more|grow(?:s|ing)?|grew'


def _changes(text):
    """Which way the first and the second thing go, or None when it is not said plainly."""
    if re.search(r'upper[- ]right (?:corner )?(?:down )?to (?:the )?(?:lower|bottom)[- ]left', text): return 'down', 'down'
    if re.search(r'(?:lower|bottom)[- ]right (?:corner )?(?:up )?to (?:the )?(?:upper|top)[- ]left', text): return 'down', 'up'
    text = re.sub(r'\bmore or less\b|\bleft to right\b', ' ', text)
    if re.search(r'\bnot\b|n\'t\b|\bupper\b|\blower\b', text): return None
    both = re.search(rf'\bboth\b[^.?!]*?\b(?:(?P<down>{_DOWN})|(?P<up>{_UP}))\b', text)
    found = ['down' if m.group('down') else 'up' for m in re.finditer(rf'\b(?:(?P<down>{_DOWN})|(?P<up>{_UP}))\b', text)]
    if both and len(found) == 1: return found[0], found[0]
    return tuple(found) if len(found) == 2 and not both else None


def _lists(text):
    """Two lists of numbers, `Price: $10, $8, $6. Tickets: 50, 70, 90`: which way each of them goes."""
    rows = [[float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', row.replace('$', ''))] for row in re.findall(r':\s*((?:\$?-?\d+(?:\.\d+)?[%°]?(?:, ?| and |; ?|(?=[.?!\s]|$))){3,})', text)]
    if len(rows) != 2 or len(rows[0]) != len(rows[1]): return None
    ways = ['up' if all(a < b for a, b in zip(r, r[1:])) else 'down' if all(a > b for a, b in zip(r, r[1:])) else None for r in rows]; return tuple(ways) if None not in ways else None


@rule('names_it_by_the_second_change')
def _(w):
    said, right, way = _kind(w.words), _kind(w.answer.casefold()), _lists(w.text) or _changes(w.text)
    if not said or not right or said == right or not way: return False
    return right == ('positive' if way[0] == way[1] else 'negative') and said == ('positive' if way[1] == 'up' else 'negative')
