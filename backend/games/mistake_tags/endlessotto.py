"""Rules for Endless Otto (4.G.A.1): lines, rays and segments, and kinds of angles. The answers are words."""
import re

from backend.games.mistakes import rule

_NO = re.compile(r'^\s*(?:no|not|nope)\b', re.I)


def _figure(text):
    """Which one figure the words name: 'line', 'ray' or 'segment'. None for no figure or for more than one."""
    text = re.sub(r'\bline segments?\b', 'segment', text.casefold())
    if re.search(r"\bnot\b|n't\b|\bor\b", text): return None
    found = {name for name in ('line', 'ray', 'segment') if re.search(rf'\b{name}s?\b', re.sub(r'\b(?:part|piece) of a line\b', '', text))}
    return found.pop() if len(found) == 1 else None


@rule('ray_or_segment')
def _(w): return {_figure(w.words), _figure(w.answer)} == {'ray', 'segment'}


@rule('a_line_has_two_ends')
def _(w):
    if _figure(w.answer) == 'segment' and _figure(w.words) == 'line': return bool(re.search(r'\bend ?points?\b|\bends?\b|\bstops?\b|\bbegins?\b|\bstarts?\b', w.text))
    asked = re.sub(r'\bline segments?\b', 'segment', w.text)
    if re.search(r'\bhow many end ?(?:point)?s\b[^.?]*\bline\b(?! of)', asked) and not re.search(r'\bray|\bsegment', asked):
        return bool(re.search(r'^\s*(?:0|zero|none|no\b)', w.answer.casefold())) and bool(re.fullmatch(r'\s*(?:it has |a line has )?(?:2|two)(?: end ?points?| ends?)?\.?\s*', w.words))
    if re.search(r'\bcan\b[^.?]*\b(?:measure|length)\b[^.?]*\bline\b', asked) and not re.search(r'\bsegment|\bray', asked): return bool(_NO.search(w.answer)) and w.yes
    return False


def _kind(text):
    found = set(re.findall(r'\b(acute|right|obtuse)\b', text.casefold()))
    return found.pop() if len(found) == 1 and not re.search(r"\bnot\b|n't\b", text.casefold()) else None


def _sizes(text): return [int(v) for v in re.findall(r'(\d+)\s*(?:°|degrees?|deg\b)', text)]


_SIDES = r'(?:sides?|rays|arms|lines|legs)'
_LONG = re.compile(rf'\b(?:long|longer|longest|short|shorter|extend\w*|stretch\w*)\b[^.?]*\b{_SIDES}\b|\b{_SIDES}\b[^.?]*\b(?:long|longer|short|shorter|extend\w*|stretch\w*)\b')


@rule('judges_by_the_look')
def _(w):
    sizes, said, key = _sizes(w.text), _kind(w.words), _kind(w.answer)
    if len(sizes) != 1 or not said or not key or said == key or _LONG.search(w.text) or not 0 < sizes[0] < 180: return False
    return key == ('acute' if sizes[0] < 90 else 'right' if sizes[0] == 90 else 'obtuse')


def _long_one(text):
    """The letter of the angle that is drawn with the longer sides."""
    found = re.search(rf'\bangle ([a-z])\b(?:(?!\bangle\b)[^.?])*\b(?:longer|long|longest) {_SIDES}\b', text) or re.search(rf'\b{_SIDES} of angle ([a-z]) (?:are|look) (?:much )?(?:longer|long)\b', text)
    return found[1] if found else None


@rule('longer_sides_bigger_angle')
def _(w):
    if not _LONG.search(w.text): return False
    sizes, answer = _sizes(w.text), w.answer.casefold()
    long_one = _long_one(w.text)
    if long_one and re.search(r'\bwhich\b[^.?]*\b(?:bigger|larger|greater|wider|biggest|largest)\b', w.text):
        named = re.fullmatch(r"\s*(?:it is |it's )?(?:angle )?([a-z])(?: is (?:bigger|larger|greater|wider))?(?: (?:because|since)\b.*)?\.?\s*", w.words)
        key = re.search(r'\bangle ([a-z])\b', answer) or re.fullmatch(r'\s*([a-z])\s*', answer)
        if not named or named[1] != long_one: return False
        return key[1] != long_one if key else bool(re.search(r'\bsame\b|\bequal\b|\bneither\b', answer))
    if re.search(r'\b(?:does|do|will|is|would)\b[^.?]*\b(?:bigger|larger|greater|wider|change|grow)\b[^.?]*\?', w.text) and not sizes:
        return bool(_NO.search(answer)) and bool(re.search(r'^\s*(?:yes|yep|true)\b', w.words)) and not re.search(r'\bshort(?:er)?\b', w.text)
    return len(sizes) == 1 and sizes[0] < 90 and _kind(answer) == 'acute' and _kind(w.words) == 'obtuse' and bool(re.search(r'\blong', w.words)) and bool(re.search(r'\blong', w.text))
