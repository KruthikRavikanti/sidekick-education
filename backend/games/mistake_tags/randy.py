"""Randy Decides: a uniform chance (wanted out of all), and results that are far from the model. Read from the numbers of the problem and the answer key."""
import re
from fractions import Fraction

from backend.games.mistakes import rule

_ASKS = r"\bprobabilit|\bchances?\b|\bp ?\(|\blikel"


def _amounts(w):
    """The amounts of the kinds in a bag: '3 red and 5 blue marbles' gives [3, 5]. Only when the key's chance fits them, else []."""
    if re.search(r'\bnot\b|\bor\b|\bwithout replac|\bthen\b|\btwice\b|\btwo\b|\bboth\b|\band then\b', re.sub(r'without looking', '', w.text)):
        return []
    found = [int(x) for x in re.findall(r'(?<![\d./])\b(\d+) (?!equal|sections|parts|sides|times|marbles? (?:in|are)\b)[a-z]+', w.text)]
    return found if len(found) >= 2 and w.right is not None and any(Fraction(x, sum(found)) == w.right for x in found) else []


def _chance(w):
    """One plain chance is asked, and the key gives a number between 0 and 1."""
    return bool(re.search(_ASKS, w.text)) and w.right is not None and 0 < w.right < 1 and w.k is not None and '%' not in w.answer


def _equal_parts(w):
    """One plain chance on a die or a spinner with equal parts, and no two or more things are asked."""
    return _chance(w) and bool(re.search(r'\b(?:die|number cube|equal (?:parts|sections)|same.size)\b', w.text)) and not re.search(r'\beven\b|\bodd\b|\bor\b|\bnot\b|\btwice\b|\bhalf\b', w.text)


@rule('assumes_equal_chances')
def _(w):
    kinds = _amounts(w)
    if not kinds and _equal_parts(w): return 0 < w.right < 1 and w.right not in (Fraction(1, 2), Fraction(1, 3)) and bool(re.fullmatch(r'1/2|50 ?%|0?\.50?|50.50', w.words.strip()))
    if not kinds or not re.search(_ASKS, w.text) or not 0 < w.right < 1: return False
    half = Fraction(1, 2); said = half if re.search(r'^(?:50 ?%|0\.50?|fifty.fifty|50.50)', w.words) else w.k
    rest = w.right / (1 - w.right)
    if len(kinds) == 2: return said == half not in (w.right, rest)
    return said in (half, Fraction(1, len(kinds))) and said not in (w.right, rest) and said not in [Fraction(x, sum(kinds)) for x in kinds]


@rule('part_over_the_rest')
def _(w):
    if not _chance(w): return False
    kinds, rest = _amounts(w), w.right / (1 - w.right)
    equal = re.search(r'\b(?:die|dice|number cube|equal|same.size|fair|numbered)\b', w.text)
    some = re.search(r'(?<![\d./])(\d+) (?:[a-z]+ )?(?:tickets?|names?|cards?|marbles?|tiles?|balls?|pens?|socks?|coins?|cookies|candies|kids|students|songs|shirts)\b[^?]*?(?<![\d./])(\d+) (?:of (?:them|the)\b|(?:are|is|win|have)\b)', w.text)   # 20 tickets, 6 of them win
    if not kinds and not equal and not (some and int(some[1]) and w.right == Fraction(int(some[2]), int(some[1]))): return False
    if re.search(r'\btwice\b|\btwo (?:dice|coins|cubes|spins)\b|\bnot\b|\btimes\b', w.text): return False
    other = [Fraction(x, sum(kinds)) for x in kinds] if kinds else [1 - w.right]
    return rest not in other + [Fraction(1, 2), Fraction(1)] + ([Fraction(1, len(kinds))] if kinds else []) and w.says(rest)   # 1/2 and 1/3 can also be 'one of the colors'


def _verdict(text):
    """'fair', 'unfair' or None: what a short answer says about the die, for the question that was asked."""
    text = text.casefold()
    if re.search(r'\bunfair|\bnot (?:a )?fair|\bbroken|\bloaded|\brigged|\bbiased|\bsuspicious', text) and not re.search(r"\bnot (?:necessarily |really )?(?:unfair|broken|loaded|rigged|biased|suspicious)|isn't", text): return 'unfair'
    if re.search(r'\bfair\b|\bluck\b|\brandom\b|\bby chance\b|\bcan happen\b|\bcould happen\b|\bnormal\b', text) and not re.search(r'too (?:far|much) for|not (?:just |only )?(?:luck|by chance|random|normal)', text): return 'fair'
    return None


def _asked(w):
    """What a plain yes would mean: 'unfair' for 'Is the die unfair?', 'fair' for 'Is the coin fair?'."""
    told = re.search(r'\btrue or false\b', w.text) and re.search(r'\b(?:unfair|not (?:a )?fair|loaded|rigged|biased)\b', w.text)   # "... so it is probably not a fair coin."
    if told and re.search(r'\d', w.text): return 'unfair'
    question = [s for s in re.split(r'(?<=[.?!]) ', w.text) if s.endswith('?')]
    if not question or not re.search(r'\b\d+|never', w.text): return None
    q = question[-1]
    return 'unfair' if re.search(r'\bunfair|\bbroken|\bloaded|\brigged|\bbiased|\bnot (?:a )?fair|\bsomething (?:is )?(?:probably |maybe )?(?:wrong|off|strange)\b|\bsuspicious', q) else 'fair' if re.search(r'\bfair\b', q) else None


def _says(text, asked):
    text = text.casefold().strip(); no, yes = re.match(r"(?:no|nope|not|false)\b", text), re.match(r'(?:yes|yep|probably|likely|true)\b', text)
    if no: return 'fair' if asked == 'unfair' else 'unfair'
    if yes: return asked
    return _verdict(text)


def _pair(w):
    asked = _asked(w)
    if not asked and re.search(r'\bluck\b', w.text) and re.search(r'\b(?:not (?:a )?fair|unfair|loaded|rigged|biased)\b', w.text) and re.search(r'\d', w.text): return _verdict(w.kid), _verdict(w.answer)   # "just luck, or probably not fair?"
    return (_says(w.kid, asked), _says(w.answer, asked)) if asked else (None, None)


@rule('any_difference_is_broken')
def _(w):
    if re.search(r'\bfair\b[^.?]*\b(?:must|will always|has to|always)\b[^.?]*\bexactly \d+', w.text): return w.yes and re.match(r'(?:false|no)\b', w.answer.casefold()) is not None
    return _pair(w) == ('unfair', 'fair')
@rule('luck_explains_everything')
def _(w): return _pair(w) == ('fair', 'unfair')
