"""Cloud on Probation: unit rates. Which number belongs to the ONE is read from the word after per, each or every, or from the right answer."""
import re

from backend.games.mistakes import F, rule

_SMALL = {'a', 'an', 'the', 'one', '1', 'of', 'single'}


def _stem(word):
    return re.sub(r'(?:ches|shes|sses|xes)$', lambda m: m[0][:-2], word) if re.search(r'(?:ches|shes|sses|xes)$', word) else re.sub(r'ies$', 'y', word) if word.endswith('ies') else word[:-1] if word.endswith('s') and not word.endswith('ss') else word


def rate(w):
    """(the whole amount, how many ones) for a problem with just two amounts that asks for one of them, or None."""
    text = re.sub(r'^\s*\d+[.)]\s+', '', w.text).replace(',000', '000')
    if re.search(r'\d ?[-+×*÷=/%] ?\d|\d%', text):
        return None
    found = re.findall(r'(\d+(?:\.\d+)?)((?:[ -][a-z]+){0,5})', text)
    if len(found) == 3:   # "1 pound" and "one" are the question, not an amount
        found = [q for q in found if q[0] != '1']
    if len(found) != 2:
        return None
    a, b = F(found[0][0]), F(found[1][0])
    if not a or not b or a == b:
        return None
    if w.right is not None:
        ways = [q for q in ((a, b), (b, a)) if q[0] / q[1] == w.right]
        return ways[0] if len(ways) == 1 else None
    ones = [_stem(x) for x in re.findall(r'\b(?:per|each|every|in one|in 1|for one|for 1)(?: single)? ([a-z]+)', text) if x not in _SMALL]
    if not ones:   # "Find the unit rate: 20 pages in 5 minutes."
        return (a, b) if 'unit rate' in text and re.search(r'\d[a-z ]* (?:in|for|to|every) \d', text) else None
    own = [ones[-1] in [_stem(x) for x in q[1].split()] for q in found]
    return (a, b) if own == [False, True] else (b, a) if own == [True, False] else None


def _near(k, value):
    """The same number, or that number rounded or cut off as a decimal, as in 0.33 for 1/3."""
    if k is None:
        return False
    if k == value:
        return True
    return any((k * 10 ** n).denominator == 1 and int(value * 10 ** n) in (int(k * 10 ** n), int(k * 10 ** n) - 1) and abs(k - value) * 10 ** n < 1 and k > 0 for n in (2, 3))


@rule('rate_turned_around')
def _(w):
    said, key = (re.search(r'(\d+(?:\.\d+)?) ?[a-z]* (?:per|for each) ([a-z]+)', x.casefold().replace('$', '')) for x in (w.kid, w.answer))   # "9 bags per dollar" for $9 per bag
    if said and key and said[1] == key[1] and _stem(said[2]) != _stem(key[2]): return True
    q = rate(w); return bool(q) and w.k != q[0] / q[1] and _near(w.k, q[1] / q[0])
@rule('subtracts_for_the_unit_rate')
def _(w): q = rate(w); return bool(q) and w.k == abs(q[0] - q[1]) != q[0] / q[1] and w.k not in q   # 6 and 3: a 3 can also be copied from the problem
_PER = r'(\d+(?:\.\d+)?)((?: [a-z]+){0,4}?) (?:per|for each|for every|in each|on each|to each|each|every|an?) ([a-z]+)'


def many(w):
    """(the amount for one, how many ones) when a problem gives a rate and asks for several: "3 cups per batch, 4 batches" is (3, 4). Else None."""
    text = re.sub(r'^\s*\d+[.)]\s+', '', w.text).replace('$', '').replace('"', ' ').replace('  ', ' '); found = re.search(_PER, text)
    numbers = re.findall(r'(\d+(?:\.\d+)?)((?:[ -][a-z]+){0,3})', text[:found.start()] + '.' + text[found.end():]) if found else []
    if len(numbers) not in (1, 2) or re.search(r'\d ?[-+×*÷=/%] ?\d|\d%', text):
        return None
    each, one = F(found[1]), _stem(found[3]); others = [F(n) for n, after in numbers]
    if one in _SMALL:
        return None
    rest = [F(n) for n, after in numbers if one in [_stem(x) for x in after.split()] and F(n) != 1]
    return (each, rest[0]) if len(set(rest)) == 1 and rest[0] != each and set(others) <= {each, rest[0]} else None


@rule('whole_amount_for_one')
def _(w):
    q = rate(w)
    if q and w.k == q[0] != q[0] / q[1]:
        return True
    claim = re.search(r'(\d+) [a-z]+ (?:for|in) (\d+) [a-z]+ (?:is|are|means) (\d+) [a-z]+ (?:per|for each) [a-z]+', w.text)
    if claim and re.search(r'\btrue\b|\bcorrect\b', w.text): return w.yes and claim[1] == claim[3] and int(claim[2]) > 1
    q = many(w)
    if not q:
        return False
    if re.search(r'\btrue\b|\bcorrect\b', w.text) and re.search(r'\b(?:in all|altogether|total|together)\b', w.text):   # "8 beads per bracelet" means 6 bracelets use 8 beads in all: true
        return w.yes and w.answer.casefold().startswith(('f', 'n')) and len(re.findall(r'(?<![\d.])' + str(q[0]) + r'(?![\d.])', w.text)) == 2
    return w.k == q[0] and (w.right is None or w.right == q[0] * q[1])
