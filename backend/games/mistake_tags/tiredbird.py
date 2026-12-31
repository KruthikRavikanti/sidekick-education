"""Rules for Tired Bird Air (6.RP.A.3): comparing two ratios, and the whole when a part and its percent are known."""
import re

from backend.games.mistakes import F, rule

_N = r'\d+(?:\.\d+)?'
_PAIR = re.compile(rf'\(\s*({_N})\s*,\s*({_N})\s*\)')


@rule('ratio_points_not_one_line')
def _(w):
    pairs = [(F(a), F(b)) for a, b in _PAIR.findall(w.text)]
    pairs = [p for p in pairs if p != (0, 0)]
    if len(pairs) < 3 or any(a == 0 for a, b in pairs) or len({b / a for a, b in pairs}) != 1: return False
    asks = re.search(r'\blines?\b', w.text)
    return bool(re.search(r"\bnot (?:on|in|make|form)\b.*\bline|\bno (?:straight )?line|(?:don't|do not|doesn't|does not)\b.*\bline|\bcurve", w.words)) or bool(asks and w.no)


def _named(text):
    """`Mix A is 2 juice to 3 water` gives {'a': (2, 3)}. Two of them, told in the same order with the same words, or None."""
    found = re.findall(rf"\b(?:mix(?:ture)?|recipe|paint|drink|batch|fuel|jug|pitcher|plane|car|blend|color|smoothie|punch|lemonade|juice|runner|train|bike|store|shop|pump|team|player|brand|truck|bus|cocoa|tea|salsa)\s+([a-dp-z]|\d)\b(?!%)[^\d%]*({_N})\s+([^\d.;%]+?)\s+({_N})\s+([a-z ]+)", _flat(text))
    if not found: found = _people(text)
    if len(found) != 2 or found[0][0] == found[1][0]: return None
    noun = lambda words: set(re.findall(r'[a-z]{3,}', words)) - {'and', 'for', 'with', 'every', 'cup', 'cups', 'spoon', 'spoons', 'part', 'parts', 'liter', 'liters', 'the', 'uses', 'has'}
    alike = lambda k: bool(noun(found[0][k]) & noun(found[1][k])) or noun(found[0][k]) == noun(found[1][k])
    if not (alike(2) and alike(4)): return None
    return {name: (F(a), F(b), noun(first)) for name, a, first, b, second in found}


def _people(text):
    """`Lila made 8 out of 20 shots. Ken made 6 out of 10 shots.` and `Sam pays $4 for 3 pens. Priya pays $7 for 8 pens.`, told the same way."""
    found = re.findall(rf"(?:^|[.!?;] +|\band )([a-z]+) ((?:makes?|made|hits?|scored?|scores|gets?|got|sinks?|sank|wins?|won|pays?|paid|earns?|earned|runs?|ran|bikes?|biked|walks?|walked|drives?|drove|types?|typed|reads?|read)) \$?({_N}) ([^\d.;%]*?)(?:of|for|in|every) ?({_N}) ([a-z]+)", _flat(text))
    if len(found) != 2 or found[0][1] != found[1][1] or found[0][5] != found[1][5]: return []
    return [(name, a, 'thing', b, 'other') for name, _v, a, _w, b, _u in found]


def _flat(text): return re.sub(r'\s+', ' ', text.replace(':', ' '))


@rule('bigger_amount_is_stronger')
def _(w):
    q = _named(w.text)
    if not q or any(b == 0 for a, b, _ in q.values()): return False
    # asked is the strongest one, not the weakest, the cheapest or the one with more water
    if not re.search(r'\b(?:which|who)\b', w.text) or re.search(r'\b(?:weak|less|least|light|lower|slow|cheap|water(?:y|ier))\w*\b', re.split(r'\b(?:which|who)\b', w.text)[-1]): return False
    if re.search(r'\bwho (?:made|hit|scored|won|got|sank|ran|read|typed|walked|drove|paid|earned) (?:the )?(?:more|most)\b(?! (?:for|per|each|every))', w.text): return False
    if re.search(r'\bwhich\b[^.?]*\b(?:uses?|has|have|needs?|takes?|contains?|with) (?:the )?(?:more|most|bigger|larger)\b', w.text): return False   # who simply has more juice? Then more is right
    (one, (a, b, _x)), (two, (c, d, _y)) = q.items()
    if a == c or a / b == c / d: return False
    more = one if a > c else two
    strong = one if a / b > c / d else two
    if more == strong: return False
    said = [n for n in (one, two) if re.search(rf'\b{re.escape(n)}\b(?! (?:good|lot|bit|little))', re.split(r'\b(?:because|since|as)\b|[,.;]', w.words)[0])]
    return said == [more]


def _part_and_percent(w):
    """15 is 30% of what number: (15, 30). One percent under 100 and one other number, and the whole is asked for."""
    percents = re.findall(rf'({_N})\s*(?:%|percent\b)', w.text)
    rest = re.findall(rf'(?<![\d.])({_N})(?!\d|\.\d)(?!\s*(?:%|percent\b))', w.text)
    if len(percents) != 1 or len(rest) != 1: return None
    part, percent = F(rest[0]), F(percents[0])
    if not (0 < percent < 100 and part > 0): return None
    # "What is 30% of 50?" and "30% of 50 birds" name the whole already
    if re.search(rf'(?:%|percent)\s+(?:off|of)\s+(?:the |a |an )?\$?{re.escape(rest[0])}\b', w.text) or re.search(r'\boff\b|\bdiscount|\btax\b|\btip\b|\bincrease|\bdecrease|\bmore than|\bless than', w.text): return None
    return part, percent


@rule('percent_of_the_part_again')
def _(w):
    q = _part_and_percent(w)
    return bool(q) and w.says(q[0] * q[1] / 100) and q[0] * 100 / q[1] != w.k


@rule('one_thing_for_every_percent')
def _(w):
    q = _part_and_percent(w)
    return bool(q) and w.says(q[0] + 100 - q[1]) and q[0] * 100 / q[1] != w.k and q[0] != q[1]
