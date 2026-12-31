"""Cold Feet (3.MD.C.5): area is measured in square units, and only squares of one size, with no holes and no overlaps, tell how big it is."""
import re

from backend.games.mistakes import rule

_LONG = r'(?:units?|inch(?:es)?|in|foot|feet|ft|centimeters?|centimetres?|cm|meters?|metres?|m|yards?|yd|miles?)'


def _asks_which_unit(w):
    """The problem asks what area is measured in, and nothing about length or around."""
    if re.search(r'\b(?:length|perimeter|around|how long|how tall|not)\b', w.text): return False
    return bool(re.search(r'\barea\b[^.?!]*\bmeasured (?:in|with)\b|\b(?:measure|measures|measuring)\b[^.?!]*\barea\b|\bunits?\b[^.?!]*\b(?:for|of) (?:the )?area\b', w.text))


def _unit_square(w):
    """A square with sides of 1, and the question is its area."""
    if re.search(r'perimeter|around|how long|\b(?:[2-9]|\d\d+)\b', w.text) or not re.search(r'\barea\b', w.text): return False
    return bool(re.search(rf'\bunit square\b|\bsquare\b[^?]*\b1 {_LONG}\b[^?]*\b(?:side|sides|long|wide|each)\b|\bsides?\b[^?]*\b1 {_LONG}\b[^?]*\bsquare\b', w.text))


# "1 inch" for the area of a square inch, or "units" when it is asked what area is measured in. "8 units" for a covered shape is left alone: that can be a word left out in a hurry
@rule('square_unit_same_as_unit')
def _(w):
    said = w.words.strip().rstrip('.!')
    if re.search(rf'\b(?:an?|one) ({_LONG}) and (?:an?|one) square \1\b', w.text) and re.search(r'\bsame\b', w.text) and re.search(r'^(?:no|false)\b', w.answer.casefold()): return w.yes and not re.search(r'\bnot\b', w.words)
    # "8 inches and 8 square inches measure the same thing. True or false?"
    if re.search(rf'\b(\d+) {_LONG} and \1 square {_LONG}\b', w.text) and re.search(r'\bsame\b', w.text) and re.search(r'^(?:no|false)\b', w.answer.casefold()): return w.yes and not re.search(r'\bnot\b', w.words)
    if re.search(r'square|\bsq\b|²|\^2', said) or w.answer and not re.search(r'square|\bsq\b|²|\^2', w.answer.casefold()): return False
    if _asks_which_unit(w): return bool(re.fullmatch(rf'(?:it is |area is |measured )?(?:in |with )?(?:plain |just )?{_LONG}', said)) and not re.fullmatch(r'm|in', said)
    if _unit_square(w): return bool(re.fullmatch(rf'(?:1|one) {_LONG}', said))
    # the unit itself is asked for, so it is not a word left out in a hurry: 15 cm for 15 square cm
    n = re.match(r'(\d+) (?:square|sq)', w.answer.casefold())
    return bool(n) and bool(re.search(r'\barea\b', w.text)) and bool(re.search(r'\b(?:and|with|write|include|give) (?:the |its |a )?(?:right |correct )?units?\b', w.text)) and bool(re.fullmatch(rf'{n[1]} ?{_LONG}', said))


@rule('area_is_how_long')
def _(w):
    if not re.search(r'\barea\b|\bspace inside\b|\bcovers?\b', w.text) or re.search(r'\bnot\b|\bperimeter\b|\baround\b|\d', w.text) or not re.search(r'\bwhich\b|\bwhat (?:is|does)\b|\bwhat area\b', w.text): return False
    if re.search(r'\blength\b|\bhow long\b', w.answer.casefold()) or re.search(r'\bhow long (?:it )?is\b.*\?|\bfind the length\b', w.text): return False
    return bool(re.fullmatch(r'(?:its |the |it is |it tells |area is |tells )*(?:length|how long (?:it|something|a thing|the \w+) is|how long)', w.words.strip().rstrip('.!')))


def _yes_no(w):
    return bool(re.search(r'(?:^|[.!?] ?)(?:is|are|can|could|do|does|did|will|may|should)\b[^.!?]*\?', w.text)) and not re.search(r'^\W*(?:yes|yep|true)\b', w.answer.casefold())


@rule('overlapping_is_fine')
def _(w):
    if not re.search(r'\boverlap(?:s|ped|ping)?\b|\bon top of each other\b', w.text) or re.search(r"\b(?:no|not|never|without|or)\b[^.?!]*\boverlap|don't overlap|doesn't overlap|same size|different size", w.text): return False
    return _yes_no(w) and w.yes and not re.search(r'\bnot\b|\bonly\b|\bbut\b', w.words)


_SIZES = r"\bdifferent sizes?\b|\bnot (?:all )?(?:the same size|as big)\b|\b(?:big|bigger|large|larger|giant)\b.*\b(?:small|smaller|little|tiny|half)\b|\b(?:small|smaller|little|tiny|half)\b.*\b(?:big|bigger|large|larger|giant)\b"


@rule('pieces_of_any_size_count')
def _(w):
    if not re.search(r'\b(?:squares?|tiles?|pieces?)\b', w.text) or re.search(r'\boverlap|\bspaces? between\b|\bholes?\b|\bperimeter\b|\baround\b|\bfraction\b', w.text): return False
    both = re.search(r'\b(\d+) (?:big|large|giant|bigger|larger)\b\D{0,40}\b(\d+) (?:small|little|tiny|smaller)\b|\b(\d+) (?:small|little|tiny|smaller)\b\D{0,40}\b(\d+) (?:big|large|giant|bigger|larger)\b', w.text)
    if both and re.search(r'\bwhat is (?:the|its) area\b|\bhow many (?:square units|small squares|unit squares)\b|\bfind the area\b', w.text) and not re.search(r'how many (?:tiles|pieces|squares) (?:are|in all)', w.text):
        a, b = (int(n) for n in both.groups() if n); right = re.search(r'\d+', w.answer); return bool(right) and w.k == a + b != int(right[0])
    asks = re.search(r'\bwhat is (?:the|its) area\b|\bhow many (?:square units|unit squares)\b|\bfind the area\b|\barea in square units\b', w.text); right = re.search(r'\d+', w.answer)
    if asks and right and w.k is not None and w.k != int(right[0]) and not re.search(r'how many (?:tiles|pieces|half squares|squares) (?:are|in all)', w.text):
        # 3 whole squares and 4 half squares, 1 big tile and 6 unit squares: every piece counted as one
        two = re.findall(r'\b(\d+) (?:(?:whole|full|half|big|large|larger|bigger|small|smaller) )?(?:unit )?(?:squares?|tiles?|halves)\b(?! wide| long)', re.sub(r'\bas (?:large|big) as [^.?]*', '', w.text))
        if len(two) == 2 and re.search(r'\bhalf\b|\bhalves\b|\bbig|\blarge', w.text): return w.k == int(two[0]) + int(two[1])
        if len(two) == 1 and re.search(r'\b\d+ half (?:unit )?squares\b', w.text): return w.k == int(two[0]) and int(right[0]) * 2 == int(two[0])
    # "5 big tiles, each larger than a unit square. She says: the area is 5 square units." True or false?
    says = re.search(r'\b(\d+) (?:big|large|bigger|larger|small|half|different)[^.]*\b(?:tiles|squares|pieces)\b.*\barea (?:is|of) \1 square units?\b', w.text) or re.search(r'\b(\d+) (?:tiles|squares|pieces) of different sizes\b.*\barea (?:is|of) \1 square units?\b', w.text)
    if says and re.search(r'true or false|\bright\b|\bcorrect\b|\bagree\b', w.text) and re.search(r'^(?:no|false)\b', w.answer.casefold()): return w.yes or w.words.strip('. ') == 'right'
    if not re.search(r'\barea\b', w.text) or not _yes_no(w) or not w.yes: return False
    return bool(re.search(_SIZES, w.text)) and not re.search(r"\bdo(?:es)?n't\b|\bnot count\b|\bmust\b|\bhave to\b|\bneed to\b|\bsame area\b", w.text)
