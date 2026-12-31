"""Rhino and the Pea: checking a take-away by adding. The rules for adding two-digit numbers are in gumcamel.py."""
import re

from backend.games.mistakes import rule


def claim(w):
    """(whole, taken, said to be left) when the problem holds exactly one full take-away such as 63 - 28 = 35."""
    found = set(re.findall(r'(?<![\d.+-])(\d+) ?- ?(\d+) ?= ?(\d+)(?!\d|\.\d| ?[+-])', w.text))
    if found: return tuple(int(x) for x in found.pop()) if len(found) == 1 else None
    # "Nia had 90 beads. She used 34 and has 56 left."
    story = re.search(r'\b(?:had|has|there (?:were|are)|starts? with|started with) (\d+)\b.*?\b(?:used|gave|gives|ate|eats|lost|loses|sold|sells|took|takes|spent|spends|uses|gave away)\b[^.?!]*?\b(\d+)\b.*?\b(\d+)\b[^.?!]*\bleft\b', w.text)
    return tuple(int(x) for x in story.groups()) if story and len(re.findall(r'\d+', w.text)) == 3 and int(story[1]) - int(story[2]) == int(story[3]) else None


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
    if re.search(rf'\badd {q[2]} ?\+ ?_+|\b{q[2]} ?\+ ?_+ ?= ?_+', w.text): return w.k == whole and w.right in (None, q[1])   # to check it, add 41 + ___
    two = re.fullmatch(r'\W*(\d+) and (\d+)\W*', w.words)
    if two and re.search(r'\bwhat two numbers\b', w.text): return whole in (int(two[1]), int(two[2])) and bool({int(two[1]), int(two[2])} & parts)
    for a, b in re.findall(r'(\d+) ?\+ ?(\d+)', w.words):
        pair = (int(a), int(b))
        if whole in pair and (pair[0] if pair[1] == whole else pair[1]) in parts:
            return True
    return False
