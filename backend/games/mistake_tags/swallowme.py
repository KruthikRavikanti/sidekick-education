"""Ground, Swallow Me: signed fractions and decimals, and the distance between two numbers. Every rule works the slip out from the numbers in the problem."""
import re
from fractions import Fraction

from backend.games.mistakes import rule

_N = r'(?:\d+ \d+/\d+|\d+/\d+|\d+\.\d+|\.\d+|\d+)'
_TERM = re.compile(rf'\s*([+-]?)\s*(?:\(\s*(-)\s*({_N})\s*\)|(-?)\s*({_N}))')


def size(text):
    """'2 1/2' or '2.5' as (whole number, part)."""
    match = re.fullmatch(r'(?:(\d+) )?(\d+)/(\d+)', text)
    if match and int(match[3]):
        return int(match[1] or 0), Fraction(int(match[2]), int(match[3]))
    if match:
        return None
    value = Fraction(text if not text.startswith('.') else '0' + text)
    return value.numerator // value.denominator, value - value.numerator // value.denominator


def signed(text):
    """What the child wrote, when it is one number: '-1 1/2' is -3/2."""
    match = re.fullmatch(rf'(?:=\s*)?(-?)\s*({_N})(?:\s*(?:units?|meters?|m|feet|ft|degrees?|°[cf]?|apart))?\.?', text.strip().casefold())
    found = size(match[2]) if match else None
    return None if found is None else (-1 if match[1] else 1) * sum(found)


def terms(w):
    """The one sum in the problem as [(takes away, has its own minus, whole, part)], or None. Only plus and minus."""
    text = w.raw.replace('{', ' ').replace('}', ' ')
    if not re.search(r'[\d)]\s*[+-]\s*[\d(-]', text) and re.search(r'\b(?:drops?|dropped|falls?|fell|sinks?|sank|dives?|dove|loses?|lost|goes down|went down|spends?|spent|rises?|rose|climbs?|climbed|goes up|went up)\b', text.casefold()):
        text = re.split('[=≈]', w.check)[0]   # a story: the sum stands in the key's working
    if re.search(r'[×÷*|^<>]|\d\s*x\s*\d|\)\s*\(|\d\s*\(', text):
        return None
    runs = [run for run in re.findall(rf'(?:[+-]?\s*(?:\(\s*-\s*{_N}\s*\)|-?\s*{_N})\s*)+', text) if re.search(r'[\d)]\s*[+-]\s*[\d(-]', run)]
    if len(runs) != 1 or re.search(r'(?<![a-z])[b-z] ?[+-]|\d[a-z](?![a-z])|[+-] ?[a-z](?![a-z])', text.casefold()):
        return None
    run, at, out = runs[0].strip(), 0, []
    while at < len(run):
        match = _TERM.match(run, at)
        if not match or (out and not match[1]):
            return None
        parts = size(match[3] or match[5])
        if parts is None:
            return None
        out.append((match[1] == '-', bool(match[2] or match[4]), *parts))
        at = match.end()
        while at < len(run) and run[at] == ' ':
            at += 1
    return out if len(out) > 1 else None


def value(term, slip=False):
    away, own, whole, part = term
    if not (away or own):
        return whole + part
    if away and own:
        return whole - part if slip and whole else whole + part
    return -whole + part if slip and whole else -(whole + part)


@rule('minus_only_on_the_whole')
def _(w):
    """-2 1/2 is taken as -2 and then +1/2. Only when a mixed number or a decimal stands after a minus."""
    found, kid = terms(w), signed(w.kid)
    if not found or kid is None:
        return False
    right, slip = sum(value(t) for t in found), sum(value(t, True) for t in found)
    key = signed(w.answer)
    return kid == slip != right and (key is None or key == right)


@rule('two_negatives_always_make_a_positive')
def _(w):
    """Going down twice, read as minus and minus make plus: -5 + (-3) is 8 or -2. Silent for a real take-away of a negative."""
    found, kid = terms(w), signed(w.kid)
    if not found or kid is None or len(found) != 2 or any(away and own for away, own, *_ in found):
        return False
    a, b = value(found[0]), value(found[1])
    key = signed(w.answer)
    return a < 0 and b < 0 and kid in (-(a + b), a - b) and kid != a + b and (key is None or key == a + b)


def ends(w):
    """The two numbers whose distance is asked, with their signs. Below sea level is minus, above is plus.
    Silent when two people go off from one place: then adding can be right."""
    text = w.raw.casefold()
    if not re.search(r'\bdistance\b|how far\b|\bapart\b|units? between|difference (?:in|between)', text) or re.search(r'\bopposite|\b(?:north|south|east|west)\b|\b(?:to the|turns?|goes) (?:left|right)\b|\b(?:walks?|walked|drives?|drove|rides?|rode|runs?|ran)\b|\(\s*-?[\d./ ]+,|\bmid|\btotal\b|altogether|\bround trip\b|\bthen\b|absolute value of', text):
        return None
    out = []
    for match in re.finditer(rf'(?<![\d./])(-?)\s?({_N})(?![\d/])((?:\s*(?:meters?|feet|foot|ft|m|km|degrees?|floors?|stor(?:y|ies)|°\s?[cf]?))?\s*(below|under|above|over)\b)?', text):
        parts = size(match[2])
        if parts is None:
            return None
        if not match[1] and sum(parts) == 0:   # 'below 0' names the zero, it is not an end
            continue
        out.append((-1 if match[1] or match[4] in ('below', 'under') else 1) * sum(parts))
    return tuple(out) if len(out) == 2 and out[0] != out[1] else None


@rule('signed_distance_slip')
def _(w):
    """A distance with a minus, or on two sides of 0 the two steps taken away instead of put together."""
    found, kid = ends(w), signed(w.kid)
    if not found or kid is None:
        return False
    a, b = found
    return kid == -abs(a - b) or (a * b < 0 and kid == abs(abs(a) - abs(b)) != abs(a - b))


@rule('adds_on_the_same_side')
def _(w):
    """-7 and -2 are 9 apart: both ways to 0 are added although the way never passes 0."""
    found, kid = ends(w), signed(w.kid)
    return bool(found) and kid is not None and found[0] * found[1] > 0 and kid == abs(found[0]) + abs(found[1])
