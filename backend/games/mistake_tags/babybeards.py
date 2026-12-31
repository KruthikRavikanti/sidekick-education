"""Baby Beards: comparing two amounts in bars and in a number sentence with a ?. All numbers come from the problem itself."""
import re

from backend.games.mistakes import F, rule

_UP = r'(?:more|longer|taller|higher|older|heavier|bigger|larger|greater|farther|further)'
_DOWN = r'(?:fewer|less|shorter|lower|younger|lighter|smaller)'


def _text(w): return re.sub(r'^\s*\d+[.)]\s+', '', w.text)
def _numbers(text): return [int(x) for x in re.findall(r'(?<![\d.,/])\d+(?![\d/]|[.,]\d)', text)]


def compared(w):
    """`Leo has 40. Zoe has 25 more. How many does Zoe have?` as (40, 25, 1), and with `fewer` (45, 20, -1). None for every other sort of story."""
    text, numbers = _text(w), _numbers(_text(w))
    if len(numbers) != 2 or re.search(r'how (?:many|much) (?:\w+ ){0,2}(?:more|fewer|less|longer|shorter)|how much|\b(?:in all|together|altogether|total|both)\b|\b(?:gets?|got|gives?|gave|buys?|bought|finds?|found|now|then|added|left)\b', text):
        return None
    said = re.search(rf'\b(?:has|have|had|is|are|was|were|picked|read|scored|made|\'s) (?:only )?(\d+) (?:\w+ ){{0,2}}?({_UP}|{_DOWN})\b', text)
    if not said or len(re.findall(rf'\b(?:{_UP}|{_DOWN})\b', text)) != 1 or int(said[1]) != numbers[1] or numbers[0] == numbers[1]:
        return None   # the amount comes first, and then the one that is compared with it
    # `Max has 38. That is 15 more than Jo` asks the other way round: nothing is claimed there
    if re.search(r'\b(?:that|this|which|it) (?:is|\'s)\b', text) and re.search(r'\bthan\b', text):
        return None
    way = 1 if re.fullmatch(_UP, said[2]) else -1
    return (numbers[0], numbers[1], way) if w.right is None or w.right == numbers[0] + way * numbers[1] else None


def sentence(text):
    """`38 + 15 = ?` as (38, '+', 15, '=', None). The ? may be a box, a line or a letter. None when it is something else."""
    found = re.fullmatch(r'\s*(\d+|[?_a-z□]+)\s*([-+])\s*(\d+|[?_a-z□]+)\s*=\s*(\d+|[?_a-z□]+)\s*\.?\s*', str(text or '').casefold().replace('−', '-').replace('–', '-'))
    if not found:
        return None
    a, sign, b, c = found.groups(); parts = [int(x) if x.isdigit() else None for x in (a, b, c)]
    return (parts[0], sign, parts[1], parts[2]) if parts.count(None) == 1 else None


def unknown(q):
    """What the ? stands for in such a sentence."""
    a, sign, b, c = q
    return (a + b if sign == '+' else a - b) if c is None else (c - b if sign == '+' else c + b) if a is None else (c - a if sign == '+' else a - c)


def written(w):
    """(the child's sentence, what the ? really is) when both sides are sentences with a ? and the child used the two numbers of the story."""
    kid, key = sentence(w.kid), sentence(w.answer)
    if not kid or not key or kid[3] is not None or sorted((kid[0], kid[2])) != sorted(_numbers(_text(w))):
        return None
    return kid, unknown(key)


@rule('bars_do_not_match_the_story')
def _(w):
    text, n = _text(w), _numbers(_text(w))
    if len(n) != 2 or n[0] == n[1] or re.search(rf'\b(?:{_UP}|{_DOWN})\b', text) or not (re.search(r'\b(?:in all|altogether|together|total|the rest|the others)\b', text) or re.search(r'\d+ ?\+ ?[?_]+ ?= ?\d+|[?_]+ ?\+ ?\d+ ?= ?\d+', text)):
        return False
    key = _numbers(w.answer); return key == [abs(n[0] - n[1])] and w.says(n[0] + n[1])
@rule('difference_taken_as_amount')
def _(w): q = compared(w); return bool(q) and w.says(F(str(q[1])))
@rule('unknown_in_the_wrong_place')
def _(w):
    q = written(w)
    return bool(q) and q[0][1] == '+' and not re.search(rf'\b(?:{_UP}|{_DOWN})\b', _text(w)) and q[1] == abs(q[0][0] - q[0][2])
@rule('more_always_means_plus')
def _(w):
    q, text = written(w), _text(w)
    if not q: return False
    up, down = bool(re.search(rf'\b{_UP}\b', text)), bool(re.search(rf'\b{_DOWN}\b', text))
    if up == down: return False
    a, b = max(q[0][0], q[0][2]), min(q[0][0], q[0][2])
    return a != b and (q[0][1] == '+' and q[1] == a - b if up else q[0][1] == '-' and q[0][0] == a and q[1] == a + b)
