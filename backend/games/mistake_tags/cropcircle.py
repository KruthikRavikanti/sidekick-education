"""Rules for Crop Circle Crew (8.G.A.1): what a child says about a length or an angle after a slide, a turn or a flip. Each works from the numbers in the problem."""
import re
from fractions import Fraction

from backend.games.mistakes import F, rule

_N = r'\d+(?:\.\d+)?'
_MOVE = r'(?:translat|slid|shift|mov|push|rotat|turn|spun|spin|reflect|flip)\w*'
_LENGTH = rf'({_N})[ -]?(?:cm|centimeters?|mm|millimeters?|m|meters?|in|inch(?:es)?|ft|feet|foot|units?|tiles?|yards?)\b'
_ANGLE = rf'({_N})[ -]?(?:°|degrees?\b)'


def _moved(w): return bool(re.search(rf'\b{_MOVE}\b', w.text))


def _split(text, measure):
    text = re.sub(rf'\b(length (?:of|is|=) {_N})(?!\d|\.\d| ?(?:units?|cm|mm|m|in|inch|inches|ft|feet|meters?|centimeters?|yards?|tiles?)\b)', r'\1 units', text)
    return _parts(text, measure)


def _parts(text, measure):
    """(how big the thing is, how far each slide or turn goes), or None when the problem does not say both.
    A number that comes after `translated`, `slid`, `rotated` ... belongs to the move, any other one to the thing."""
    moves = r'(?:translat|slid|shift|mov|push)\w*' if measure == _LENGTH else r'(?:rotat|turn|spun|spin)\w*|\brotation of'
    thing, far = [], []
    for part in re.split(r'(?<=[.?!;])\s+', text):
        for hit in re.finditer(measure, part):
            head = part[:hit.start()]
            near = [m.end() for m in re.finditer(rf'\b(?:{moves})', head)]
            # "is rotated 90 degrees" is a move, "after it is translated, a segment 5 cm long" is not
            between = head[near[-1]:] if near else ''
            (far if near and not re.search(r'\b(?:segment|side|angle|line|measures?|triangle|plank|length|long|image)\b|,\s*(?:an?|the)\b', between) else thing).append(F(hit[1]))
    asked = re.search(rf'\b(?:image|size|measure) of the ({_N}) ?(?:°|degrees?) angle', text) if measure == _ANGLE else None   # three angles, and one of them is asked for
    if asked and F(asked[1]) in thing: thing = [F(asked[1])]
    return (thing[0], far) if len(set(thing)) == 1 and far else None


def _believed(w, measure):
    """`True or false: a 65 degree angle is rotated 45 degrees, its image measures 110 degrees.` True."""
    hits = list(re.finditer(measure, w.text))
    if len(hits) < 3 or not w.yes or not re.match(r'(?:false|no)\b', w.answer.casefold()) or not re.search(r'\bimage\b|\bnow\b|\bnew\b|\bafter|\'', w.text): return False
    found = _split(w.text[:hits[-1].start()], measure)
    return bool(found) and F(hits[-1][1]) in {found[0] + d for d in found[1]}


def _added(w, measure):
    if _believed(w, measure): return True
    found = _split(w.text, measure)
    if not found or re.search(r'\bhow far\b|\bin all\b|\baltogether\b|\btotal\b', w.text): return False
    size, far = found
    if w.right is not None and w.right != size: return False
    said = _said(w)
    return said is not None and said != size and said in {size + d for d in far} | {size + sum(far, Fraction(0))}


def _said(w):
    found = re.findall(rf'-?{_N}', w.words)
    return F(found[0].lstrip('-')) * (-1 if found[0].startswith('-') else 1) if len(found) == 1 else None


def _changes(w, about):
    """The child says that a length (or an angle) changed: yes to `does it change`, no to `is it the same`, or longer, wider, different."""
    if not _moved(w) or not re.search(about, w.text) or re.search(r'\bdilat|\bscale|\bstretch|\benlarg', w.text): return False
    if re.search(r'\bposition|\bcoordinates?|\borientation|\bwhere\b', w.text): return False
    if re.search(r"\b(?:the )?same\b|\bstays?\b|\bnot? change|n't change|\bunchanged|\bcongruent|\bequal", w.words) and not re.search(r"\bnot (?:the )?(?:same|equal|congruent)\b", w.words): return False
    if re.search(r'\bdifferent|\blonger|\bshorter|\bwider|\bnarrower|\bbigger|\bsmaller|\bchanged?s?\b|\bnot (?:the )?(?:same|equal|congruent)\b', w.words): return True
    if re.search(r'\bchanges?\b|\bdifferent', w.text) and not re.search(r'\bsame\b|\bstay', w.text): return w.yes
    return bool(re.search(r'\bsame\b|\bstays?\b|\bcongruent|\bequal', w.text)) and w.no


@rule('a_move_changes_the_length')
def _(w):
    said = _said(w)
    if said is not None and said < 0 and w.right == -said and re.search(r'\b(?:reflect|flip|mirror)', w.text) and re.search(r'\blong\b|\blength', w.text): return True   # a flipped 5 read as -5
    return _changes(w, r'\blengths?\b|\blong\b|\bsides?\b|\bsegment') and not re.search(r'\bangles?\b', w.text)


@rule('adds_the_slide_to_the_length')
def _(w): return _added(w, _LENGTH)


@rule('a_move_changes_the_angle')
def _(w):
    if not re.search(r'\bangles?\b', w.text): return False
    # a flipped 40 degree angle read as -40
    size, said = re.findall(_ANGLE, w.text), _said(w)
    if said is not None and size and re.search(r'\b(?:reflect|flip|mirror)', w.text) and said == -F(size[0]): return True
    return _changes(w, r'\bangles?\b')


@rule('adds_the_turn_to_the_angle')
def _(w): return bool(re.search(r'\bangle|°|degree', w.text)) and _added(w, _ANGLE)
