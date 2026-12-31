"""Copy Cat: 5 × 7 as 5 groups of 7, and writing it for a picture. The groups and the size are read from the problem itself."""
import re

from backend.games.mistakes import rule

_TIMES = r'[x×*·]'
_HOLD = r'(?:holds?|have|has|with|of|gets?|carry|carries|contains?|that hold|that have|and each|full of)'


def groups(w):
    """(how many groups, how many in each) when the problem says which is which and names no other number (their product may stand there). Else None."""
    text = re.sub(r'^\s*\d+[.)]\s+', '', w.text); numbers = re.findall(r'\d+', text)
    if len(numbers) < 2 or re.search(r'[/.]\d|\+|÷|\d ?- ?\d', text):
        return None
    turned = re.search(r'\b(\d+) [a-z ]+? (?:in|on|at|for) each of (?:the )?(\d+)\b', text)
    found = (re.search(rf'\b(\d+) ?{_TIMES} ?(\d+)\b', text) or re.search(rf'\b(\d+) (?:equal |full |small |big )?[a-z]+ {_HOLD} (\d+)\b', text)
             or re.search(r'\b(\d+) [a-z ]+\b.*\b(?:each|every)(?: one)?(?: [a-z]+)? (?:has|holds|gets|have|with|contains) (\d+)\b', text))
    # "4 plates. There are 6 cookies on each plate", "5 bags with 3 apples in each bag"
    named = re.search(r'\b(\d+) (?:equal |full |small |big )?([a-z]+?)(?:e?s)?\b[^\d]*?\b(\d+) [a-z ]+? (?:in|on|at|for) (?:each|every) \2\b', text)
    if named: found = named[1], named[1], named[3]
    if turned:
        found = int(turned[2]), int(turned[1])
    elif found:
        found = int(found[1]), int(found[2])
    if not found or 0 in found or any(int(n) not in (*found, found[0] * found[1]) for n in numbers):
        return None
    if any((int(a), int(b)) != found for a, b in re.findall(rf'\b(\d+) ?{_TIMES} ?(\d+)\b', text)):
        return None
    return None if w.right is not None and w.right != found[0] * found[1] else found


def repeated(w):
    """`6 + 6 + 6 + 6 + 6 = ? Write it as a multiplication.`: (5, 6), when the text has this one row and no other number."""
    rows = re.findall(r'(?<![\d.])(\d+)((?: ?\+ ?\1\b)+)', w.text); numbers = re.findall(r'\d+', w.text)
    if len(rows) != 1 or not re.search(r'\bmultipl|\btimes\b', w.text): return None
    n = rows[0][1].count('+') + 1; size = int(rows[0][0]); return (n, size) if all(int(x) in (size, n * size) for x in numbers) else None


def _writes(w):
    return bool(re.search(r'\bwrite\b|\bequation\b|\bsentence\b', w.text)) or bool(re.fullmatch(rf'\d+ ?{_TIMES} ?\d+(?: ?= ?\d+)?', w.answer.casefold()))   # the directions can say it for the whole page


@rule('adds_instead_of_groups')
def _(w):
    means = re.search(rf'\bwhat does (\d+) ?{_TIMES} ?(\d+) mean\b|\bsame as (\d+) ?{_TIMES} ?(\d+)\b', w.text)   # the child writes 9 + 6, or "9 and 6 more"
    if means and 'group' in w.answer.casefold():
        a, b = [x for x in means.groups() if x]; return a != b and bool(re.fullmatch(rf'{a} ?(?:\+|and|plus) ?{b}(?: more)?\.?', w.words.strip()))
    q = groups(w); return bool(q) and not _writes(w) and w.k == sum(q) != q[0] * q[1]
@rule('counts_one_group_too_many')
def _(w):
    q = groups(w)
    if not q: return False
    row = re.fullmatch(r'\d+(?: ?\+ ?\d+)+(?: ?= ?\d+)?', w.words.strip())
    if row: return [int(x) for x in re.split(r'\+', w.words.split('=')[0])] == [q[1]] * (q[0] + 1)
    return not _writes(w) and w.k == (q[0] + 1) * q[1]
@rule('writes_plus_for_groups')
def _(w): q, said = groups(w) or repeated(w), re.fullmatch(r'(\d+) ?\+ ?(\d+)(?: ?= ?\d+)?', w.words.strip()); return bool(q and said and _writes(w)) and not re.search('addition', w.text) and q != (2, 2) and sorted((int(said[1]), int(said[2]))) == sorted(q)
@rule('groups_and_size_swapped')
def _(w):
    # "6 × 9 = 54. Which number tells how many groups there are?" and the child names the other one
    facts = re.findall(rf'\b(\d+) ?{_TIMES} ?(\d+)(?: ?= ?(\d+))?', w.text)
    if len(facts) == 1 and re.search(r'\b(?:which|what) (?:number|factor)\b', w.text) and len(re.findall(r'\d+', w.text)) == 2 + bool(facts[0][2]):
        a, b = int(facts[0][0]), int(facts[0][1]); asks = a if re.search(r'\b(?:how many|number of) (?:equal )?groups\b', w.text) else b if re.search(r'\b(?:in|on) (?:each|every|one)\b', w.text) else None
        return asks is not None and a != b and w.right == asks and w.says(b if asks == a else a)
    q, said = groups(w) or repeated(w), re.fullmatch(rf'(\d+) ?{_TIMES} ?(\d+)(?: ?= ?(\d+))?', w.words.strip())
    if q and re.search(rf'\b{q[1]} ?{_TIMES} ?{q[0]}\b', w.answer.casefold()): return False   # the answer key takes both orders
    return bool(q and said and _writes(w)) and not re.search(rf'\d ?{_TIMES} ?\d', w.text) and q[0] != q[1] and (int(said[1]), int(said[2])) == (q[1], q[0]) and (not said[3] or int(said[3]) == q[0] * q[1])
