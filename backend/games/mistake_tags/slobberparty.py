"""Slobber Party (K.CC.B.5): how many things are in a ring, in rows or scattered. One too many or one too few, and only when that is all the problem asks."""
import re

from backend.games.mistakes import rule

_RING = r'\b(?:in|into|round|around) (?:a|the|one|this) (?:big |small |round )?(?:circle|ring)\b|\b(?:sit|stand|are|is|chairs|goes?|all) (?:all )?(?:round|around) (?:the|a)\b|\baround the\b'


def _asked(w, most):
    """The one number of things the problem asks for, up to `most`, or None when it asks for something else (more, fewer, two groups, a story)."""
    said = re.fullmatch(r'(\d+)(?: [a-z]+)?\.?', w.answer.casefold()); right = int(said[1]) if said else 0
    if not 3 <= right <= most: return None
    if not re.search(r'\bhow many\b|\bcount\b', w.text): return None
    if re.search(r'\b(?:left|more|fewer|less|altogether|each group|tap every|match|drag|give|take|took|away|add|plus|minus|count out|count to|count on|start at|next|after|before|needs?|sides?|corners?|numbers?)\b|[+=]', w.text): return None
    if any(int(n) not in (right, 1) and not re.search(rf'\b(?:rows?|columns?|lines?) of {n}\b|\b{n} rows?\b', w.text) for n in re.findall(r'\d+', w.text)): return None
    return right if len(re.findall(r'\d+', w.kid)) == 1 else None


@rule('goes_round_again')
def _(w): n = _asked(w, 20); return bool(n and re.search(_RING, w.text)) and w.says(n + 1)


# in a circle one too few can also be stopping too early, so there nothing is said
@rule('skips_one')
def _(w): n = _asked(w, 20); return bool(n) and not re.search(_RING, w.text) and w.says(n - 1)


@rule('counts_a_loose_one_twice')
def _(w): n = _asked(w, 10); return bool(n) and not re.search(_RING + r'|\brows?\b|\bline\b', w.text) and w.says(n + 1)


@rule('misses_one')
def _(w): n = _asked(w, 10); return bool(n) and not re.search(_RING + r'|\brows?\b|\bline\b', w.text) and w.says(n - 1)
