"""Llama Spit Cup: line plots with halves, fourths and eighths. Read from the lengths in the problem."""
import re
from collections import Counter
from fractions import Fraction

from backend.games.mistakes import F, rule

_AMOUNT = r'\d+ \d+/\d+|\d+/\d+|\d+'
_NUMBER = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8}


def _right(w):
    """The right answer as a number, also from `4/8 inch (or 1/2)`."""
    found = re.findall(_AMOUNT, w.answer.replace('{', '').replace('}', '').replace('|', '/'))
    return w.right if w.right is not None else F(found[0]) if found and len({F(x) for x in found}) == 1 else None


def _places(text):
    """`2 at 3/8, 1 at 1` as a Counter of places, or None when it says anything else."""
    text = text.replace(' and ', ', ').strip(' .')
    parts = [p.strip() for p in text.split(',') if p.strip()]; out = Counter()
    for part in parts:
        m = re.fullmatch(rf'(\d+) (?:dots? |xs? |x\'s )?(?:at|on|above) ({_AMOUNT})(?: inch(?:es)?| in)?', part)
        if not m: return None
        out[F(m[2])] += int(m[1])
    return out or None


def _listed(w):
    """The lengths that a problem lists, `3/4, 1/2, 3/4, 1 and 1/8 inch`, as text."""
    m = re.search(rf'((?:(?:{_AMOUNT})(?:, and |, | and )){{2,}}(?:{_AMOUNT}))', w.text)
    return re.findall(_AMOUNT, m[1]) if m else []


def _top_as_eighths(text):
    m = re.fullmatch(r'(\d+)/(\d+)', text)
    return Fraction(int(m[1]), 8) if m else F(text)


@rule('top_number_counts_the_marks')
def _(w):
    listed, said = _listed(w), _places(w.kid.casefold())
    if listed and said:
        right = _places(re.sub(r'(\d)\s*\|\s*(\d)', r'\1/\2', w.answer.casefold()).replace('{', '').replace('}', ''))
        return right == Counter(F(x) for x in listed) and said != right and said == Counter(_top_as_eighths(x) for x in listed)
    if not re.search(r'fourths|quarters|sixteenths', w.text):
        only = [f for f in w.fractions if f != (1, 8)]
        # "3/4 inch. On which mark does it go?" with the answer 6, or "above ___/8": the key itself says that the marks are eighths
        if len(only) == 1 and only[0][1] in (2, 4) and re.search(r'\b(?:which|what) (?:mark|eighth)\b|\bhow many (?:marks|eighths|spaces)\b|[_?]+ ?/ ?8\b', w.text) and w.right == Fraction(8 * only[0][0], only[0][1]): return w.says(Fraction(only[0][0]))
        # "Ben puts the X for 3/4 above 3/8. Is he right?"
        if len(only) == 2 and only[0][1] in (2, 4) and only[1] == (only[0][0], 8) and re.search(r'\b(?:above|over|at|on)\b', w.text) and re.search(r'\b(?:right|correct)\b[^?]*\?', w.text) and re.match(r'\s*no\b', w.answer.casefold()): return w.yes
    if not re.search(r'eighths|/8', w.text) or re.search(r'fourths|quarters|sixteenths', w.text): return False
    asked = [(a, b) for a, b in w.fractions if b in (2, 4)]
    if len(asked) != 1 or len([f for f in w.fractions if f != (1, 8)]) != 1: return False
    a, b = asked[0]; true = Fraction(a, b)
    if re.search(r'how many eighths|which mark|what mark|number of eighths', w.text) and _right(w) in (true * 8, true): return w.says(Fraction(a), Fraction(a, 8))
    return _right(w) == true != Fraction(a, 8) and w.k == Fraction(a, 8)


@rule('reads_the_plot_wrong')
def _(w):
    if not re.search(r'difference|how much (?:\w+ )?(?:longer|shorter|taller|farther|more|heavier)', w.text) or len(w.fractions) + len(w.mixed) != 2 or w.mixed: return False
    a, b = (Fraction(*f) for f in w.fractions)
    return _right(w) == abs(a - b) != a + b and w.says(a + b)


def _groups(w):
    """How many things have each length: [(3, 1/4), (2, 1/2)]. Only when every length in the problem has its count."""
    text = re.sub(r'\b(' + '|'.join(_NUMBER) + r')\b', lambda m: str(_NUMBER[m[1]]), w.text)
    marks = re.findall(rf'({_AMOUNT})(?: inch(?:es)?| yards?| feet| foot| in)? ?[:=] ?(x(?:[ ,]*x)*)\b', text)
    if marks: return [(len(re.findall('x', x)), F(a)) for a, x in marks], len(re.findall(r'\d+/\d+', text))
    # "4 X's above 1/2 mile and 2 X's above 1 mile", "1/4 has 3 X's, 1/2 has 2 X's"
    above = [(int(n), F(a)) for n, a in re.findall(rf"(?<![\d/])(\d+) (?:x'?s?|dots?|marks?) (?:is |are )?(?:above|over|at|on) ({_AMOUNT})(?![\d/])", text)] or [(int(n), F(a)) for a, n in re.findall(rf"(?<![\d/])({_AMOUNT})(?: inch(?:es)?| yards?| feet| foot| miles?| cups?)? has (\d+) (?:x'?s?|dots?|marks?)(?![a-z])", text)]
    if above: return above, len(above) if all(F(f) in {a for _, a in above} for f in re.findall(r'\d+/\d+', text)) else -1
    found = re.findall(r"(?<![\d/])(\d+)(?! ?[/\d]) (?:[a-z']+ ){0,5}?(\d+ \d+/\d+|\d+/\d+)", text)
    return [(int(n), F(a)) for n, a in found], len(re.findall(r'\d+/\d+', text))


@rule('counts_each_place_once')
def _(w):
    if not re.search(r'total|all together|altogether|in all|sum\b|combined|end to end|how long are', w.text): return False
    alone = re.search(rf"\b(\d+) x'?s? (?:above|over|at) ({_AMOUNT})\b[^.?]*\bnone (?:above|over|at) any other", w.text)   # 4 Xs above 1 1/2 and none above any other number
    if alone: return int(alone[1]) > 1 and _right(w) == int(alone[1]) * F(alone[2]) and w.says(F(alone[2]))
    listed = [F(x) for x in _listed(w)]   # leaves: 1/8, 1/8, 3/8, 3/8, 3/8
    if listed and len(set(listed)) < len(listed) and not re.search(r"\bx'?s?\b", w.text): return _right(w) == sum(listed) and w.says(sum(set(listed)))
    groups, lengths = _groups(w)
    if not groups or len(groups) != lengths or len({a for _, a in groups}) != len(groups) or all(n == 1 for n, _ in groups): return False
    return _right(w) == sum(n * a for n, a in groups) and w.says(sum(a for _, a in groups))
