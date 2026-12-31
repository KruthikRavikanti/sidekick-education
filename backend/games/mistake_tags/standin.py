"""No Reflection: opposites and places on the number line. Read from the number in the problem and the numbers the child wrote."""
import re
from fractions import Fraction
from math import floor

from backend.games.mistakes import rule

_ONE = r'-?(?:\d+/\d+|\d+\.\d+|\d+)(?![\d/.]*\d)'


def _place(w):
    """The one number that has to be placed on a number line, as text, when it is a fraction or a decimal between whole numbers."""
    if re.search(r'opposite|\d ?[+×÷*=<>]|\d - \d', w.text) or not re.search(r'number line|between which|which two|\bplace\b|\blies?\b', w.text): return None
    found = re.findall(r'(?<![\d/.])-?\d+(?: \d+/\d+|/\d+|\.\d+)?', w.text)
    if len(found) != 1 or ' ' in found[0] or not re.search(r'[/.]', found[0]) or found[0].endswith('/0'): return None
    return found[0] if Fraction(found[0]).denominator > 1 else None


def _pair(w):
    """The two whole numbers of `between -3 and -4`, or None when the child wrote anything else."""
    found = re.fullmatch(r"(?:it(?:'s| is| goes)? |is )?(?:halfway |in )?(?:between )?(-?\d+) (?:and|&|to) (-?\d+)\.?", w.words)
    return (int(found[1]), int(found[2])) if found else None


@rule('negative_part_toward_zero')
def _(w):
    q, said = _place(w), _pair(w)
    if not q or not said: return False
    low = floor(Fraction(q))
    if low >= -1: return False   # -1/2 between 0 and 1 may also be a lost minus sign
    if '/' in q and sorted(said) == sorted(-int(x) for x in q.strip('-').split('/')): return False
    return sorted(said) == [low + 1, low + 2]


@rule('fraction_between_its_numbers')
def _(w):
    q, said = _place(w), _pair(w)
    if not q or not said or '/' not in q: return False
    sign = -1 if q.startswith('-') else 1
    two, low = sorted(sign * int(x) for x in q.strip('-').split('/')), floor(Fraction(q))
    if two in ([low, low + 1], [low + 1, low + 2]): return False   # the same words could come from the other slip
    return sorted(said) == two


def _opposite(w):
    """The number whose opposite is asked for: `the opposite of 2/5` or `-(-3)`. None for anything longer."""
    if re.search(r'reciprocal|multiplicative|inverse|how far|distance', w.text): return None
    found = re.findall(rf'\bopposite of ({_ONE})', w.text) or re.findall(rf'-\(({_ONE})\)', w.text)
    return Fraction(found[0]) if len(set(found)) == 1 and not re.search(r'-\(-\(|opposite of the opposite|opposite of -\(', w.text) else None


@rule('double_minus_stays_minus')
def _(w):
    x = _opposite(w)
    return x is not None and x < 0 and w.says(x)


@rule('opposite_as_flipped_fraction')
def _(w):
    x = _opposite(w)
    return x is not None and abs(x) not in (0, 1) and w.says(1 / x, -1 / x)
