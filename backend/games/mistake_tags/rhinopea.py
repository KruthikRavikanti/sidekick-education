"""Rhino and the Pea: checking a take-away by adding. The rules for adding two-digit numbers are in gumcamel.py."""
import re

from backend.games.mistakes import rule


def claim(w):
    """(whole, taken, said to be left) when the problem holds exactly one full take-away such as 63 - 28 = 35."""
    found = set(re.findall(r'(?<![\d.+-])(\d+) ?- ?(\d+) ?= ?(\d+)(?!\d|\.\d| ?[+-])', w.text))
    return tuple(int(x) for x in found.pop()) if len(found) == 1 else None


@rule('does_not_check')
def _(w):
    q = claim(w)
    if not q or q[0] - q[1] == q[2] or re.search(r'[+\d]', w.words) or not re.search(r'\bis\b|\bcheck|true|right|correct', w.text):
        return False
    return w.yes or (not w.no and bool(re.search(r'\b(?:right|correct)\b', w.words)) and not re.search(r'\bnot\b|incorrect', w.words))


@rule('checks_with_the_start_number')
def _(w):
    q = claim(w)
    if not q or 0 in q or not re.search(r'\bcheck|\badd|plus', w.text):
        return False
    whole, parts = q[0], set(q[1:]) - {q[0]}
    for a, b in re.findall(r'(\d+) ?\+ ?(\d+)', w.words):
        pair = (int(a), int(b))
        if whole in pair and (pair[0] if pair[1] == whole else pair[1]) in parts:
            return True
    return False
