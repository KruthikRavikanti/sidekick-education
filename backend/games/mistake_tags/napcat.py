"""Cat on the Keyboard (6.SP.B.4): one dot for each piece of data, and the middle of a list that is not in order."""
import re
from fractions import Fraction

from backend.games.mistakes import F, rule

_N = r'-?\d+(?:\.\d+)?'


def _list(w):
    """The data in the problem: `3, 9, 6, 7, 9, 3 and 2`. None when there is no single list of 5 or more."""
    found = re.findall(rf'(?<![\w.]){_N}(?:(?:, ?and |, ?| and ){_N})+(?![\w/%]|\.\d)', w.text); found = [[F(n) for n in re.findall(_N, text)] for text in found]
    found = [each for each in found if len(each) >= 5]; return found[0] if len(found) == 1 else None


def _spots(text):
    """`1 at 2, 2 at 3` or `2 dots above 3`: {2: 1, 3: 2}, else None."""
    found = re.findall(rf'(?<![\d.])(\d+)(?: dots?)? (?:at|above|over|on) ({_N})', text); return {F(v): int(n) for n, v in found} if found else None


@rule('one_dot_for_each_number')
def _(w):
    told = re.findall(rf'\b(\d+) (?:kids?|students?|children|people|days?|friends?) (?:say|said|have|has|had|read|got|chose|picked) ({_N})\b', w.text); over = re.search(rf'how many (?:dots|xs)[^.?]*\b(?:at|above|over|on) (?:the )?({_N})', w.text)
    if len(told) > 1 and over: return any(F(v) == F(over[1]) and int(n) > 1 and w.right == int(n) for n, v in told) and w.says(Fraction(1))
    data = _list(w)
    if not data or len(set(data)) == len(data): return False
    drawn = _spots(w.kid.casefold())
    if drawn is not None and len(drawn) > 1: return set(drawn) == set(data) and set(drawn.values()) == {1}
    if w.k is None or not re.search(r'\bdots?\b|\bx(?:s|\'s)\b|\bmarks\b', w.text): return False
    one = re.search(rf'(?:how many|_+) (?:dots|xs|x\'s|marks)[^.?]*?\b(?:at|above|over|on|for)(?: the)?(?: number)? ({_N})(?![\d.]*\d)', w.text)
    if one: n = data.count(F(one[1])); return n > 1 and w.says(Fraction(1)) and w.right in (None, n)
    if re.search(r'how many (?:dots|xs|x\'s|marks)', w.text) and not re.search(r'more|most|less|fewer|than', w.text): return w.says(Fraction(len(set(data)))) and w.right in (None, len(data))
    return False


def _summary(text, data=None):
    """The five numbers a child wrote, with or without their names: (min, Q1, median, Q3, max)."""
    text = re.sub(r'\bq ?[13]\b', 'q', text.casefold()); found = re.findall(rf'(?<![\w.]){_N}', text); return [F(n) for n in found] if len(found) == 5 else None


@rule('middle_of_the_messy_list')
def _(w):
    data = _list(w)
    if not data or len(data) % 2 == 0 or data in (sorted(data), sorted(data, reverse=True)): return False
    n, mid = len(data), data[len(data) // 2]; line = sorted(data)
    if mid == line[n // 2]: return False
    if re.search(r'five[- ]number|5[- ]number|summary', w.text):
        said = _summary(w.kid); return bool(said) and said[2] == mid and (n % 4 != 3 or said[1] in (data[n // 4], line[n // 4]))
    if not re.search(r'\bmedian\b|\bmiddle number\b|\bmiddle line\b|\bline (?:inside|in|within|in the middle of) (?:of )?the box\b', w.text) or re.search(r'\bmean\b|\bmode\b|\brange\b|quartile|\bq ?[13]\b', w.text): return False
    # the same number could come from another idea of the center
    others = {sum(data) / n, (line[0] + line[-1]) / 2, line[-1] - line[0]} | ({v for v in data if data.count(v) == max(map(data.count, data))} if len(set(data)) < n else set())
    return w.says(mid) and mid not in others


@rule('box_from_min_to_max')
def _(w):
    five = re.search(rf'\bmin(?:imum)?:? ({_N}),? q1:? ({_N}),? (?:median|med):? ({_N}),? q3:? ({_N}),? (?:and )?max(?:imum)?:? ({_N})', w.text); side = re.search(r'\b(left|right) (?:side|edge|end) of the box', w.text)
    if five and side: low = side[1] == 'left'; return w.right == F(five[2 if low else 4]) and w.says(F(five[1 if low else 5]))
    if re.search(r'\bbox\b[^.?]*\bfrom the (?:smallest|lowest|least|minimum)\b[^.?]*\bto the (?:largest|biggest|greatest|highest|maximum)\b', w.text) and 'whisker' not in w.text: return w.yes and bool(re.match(r'(?:false|no)\b', w.answer.casefold()))
    if not re.search(r'\bbox\b', w.text) or not re.search(r'\bbetween\b|\bfrom\b|\bstarts?\b|\bends?\b|\bedges?\b|\bsides?\b', w.text) or re.search(r'whisker', w.text): return False
    low, high = re.search(r'\bmin(?:imum)?\b|\b(?:smallest|lowest|least)\b', w.words), re.search(r'\bmax(?:imum)?\b|\b(?:biggest|largest|highest|greatest)\b', w.words)
    if low and high: return not re.search(r'\bq ?[13]\b|quartile|median', w.words)
    data, said = _list(w), [F(n) for n in re.findall(_N, w.kid)]; return bool(data) and len(said) == 2 and sorted(said) == [min(data), max(data)]
