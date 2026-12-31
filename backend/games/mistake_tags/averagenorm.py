"""Perfectly Average: the mean as a fair share, and what one number says about a group. Every number comes from the problem itself."""
import re
from collections import Counter
from fractions import Fraction

from backend.games.mistakes import F, rule

_NUM = r'\d+\.\d+|\d+'


def _only(text):
    found = re.findall(rf'(?<![\d./]){_NUM}(?![\d/])', text or '')
    return F(found[0]) if len(found) == 1 else None


def _data(w):
    """(the numbers, their mean) when the problem gives a list of three or more and asks for its mean, or to share it out. Else None."""
    text = re.sub(r'^\s*\d+[.)]\s+', '', w.text)
    if not re.search(r'\bmean\b|\baverage\b|every ?\w* (?:has|gets|have|get) the same (?:number|amount)|every ?\w+ (?:has|gets) the same|share(?:d)? (?:them |it )?(?:out )?equally', text) or re.search(r'\bmatch\b|\bmedian\b|\bmode\b|\brange\b|deviation|frequency|\btimes\b|%', text):
        return None
    lists = re.findall(rf'(?:{_NUM})(?:(?:, and |, | and )(?:{_NUM})){{2,}}', text)
    if len(lists) == 1:
        data = [F(n) for n in re.findall(_NUM, lists[0])]
    elif not lists:   # 3 km on Monday, 5 km on Tuesday and 7 km on Friday
        data = [F(n) for n in re.findall(rf'(?<![\d./:$]){_NUM}(?![\d/:])', text)]
    else:
        return None
    if len(data) < 3:
        return None
    mean = sum(data) / Fraction(len(data))
    key = _only(w.answer)
    if w.answer and (key is None or abs(key - mean) > Fraction(1, 100)):
        return None
    return data, mean


def _said(w):
    return _only(w.words)


def _middle(data):
    low = sorted(data); half = len(low) // 2
    return low[half] if len(low) % 2 else (low[half - 1] + low[half]) / 2


def _common(data):
    count = Counter(data).most_common(2)
    return count[0][0] if count[0][1] > 1 and (len(count) < 2 or count[1][1] < count[0][1]) else None


@rule('mean_as_most_common')
def _(w):
    if re.search(r'true or false', w.text) and re.search(r'\bmean\b[^?]*\b(?:is|are) (?:the )?most common\b|\bmean\b[^?]*\bmost common (?:score|number|value|one)?\b', w.text) and not re.search(r'\bnot\b', w.text) and re.search(r'^false\b', w.answer.casefold()):
        return w.yes
    if re.search(r'\bmean\b.*(?:most|usually|exactly|common)', w.text) and re.search(r'^(?:does|do|did|is|are|can)\b|[.?!] (?:does|do|did|is it|are)\b', w.text) and re.search(r'^no\b', w.answer.casefold()):
        return w.yes
    if re.search(r'most common|most often', w.text) and re.search(r'^(?:the )?mode\b', w.answer.casefold()):
        return bool(re.search(r'^(?:the )?mean\b', w.words)) and 'mode' not in w.words
    q = _data(w)
    return bool(q) and _common(q[0]) is not None and _common(q[0]) not in (q[1], _middle(q[0])) and _said(w) == _common(q[0])


@rule('mean_must_be_a_whole_number')
def _(w):
    # a mean such as 1.4 is given, and somebody says it can not be: "Jaden says that must be a mistake. Is he right?", or true or false
    if re.search(r'\b(?:mean|average)\b[^?]*\d\.\d', w.text) and not re.search(r'\bround', w.text):
        doubt = re.search(r"\bmistake\b|\bimpossible\b|\bnot (?:be )?possible\b|\bcan ?not be\b|\bcan't be\b|\bnobody (?:can|has|could)\b", w.text)
        if doubt and re.search(r'\bright\b|\bcorrect\b|\bagree\b|true or false', w.text) and re.search(r'^(?:no|false)\b', w.answer.casefold()):
            return w.yes
        if not doubt and re.search(r'true or false', w.text) and re.search(r'\bpossible\b|\bcan be\b|\bcould be\b', w.text) and re.search(r'^true\b', w.answer.casefold()):
            return w.no
    if re.search(r'\b(?:can|could|possible)\b', w.text) and re.search(r'\bmean\b|\baverage\b', w.text) and re.search(r'^yes\b', w.answer.casefold()) and re.search(r'\d\.\d|\d/\d|decimal|fraction|not (?:in|one of|a whole)|nobody|no one|none of', w.text):
        return w.no
    q = _data(w)
    if not q or q[1].denominator == 1 or any(x.denominator > 1 for x in q[0]) or re.search(r'\bround|nearest|whole number|\babout\b|estimate', w.text):
        return False
    said, part = _said(w), q[1] % 1
    near = {q[1] - part} if part < Fraction(1, 2) else {q[1] - part + 1} if part > Fraction(1, 2) else {q[1] - part, q[1] - part + 1}
    return said in near and said not in (_middle(q[0]), _common(q[0]))


@rule('takes_the_common_or_middle')
def _(w):
    q = _data(w)
    return bool(q) and _said(w) is not None and _said(w) != q[1] and _said(w) in {x for x in (_common(q[0]), _middle(q[0])) if x is not None}


@rule('adds_but_does_not_divide')
def _(w):
    q = _data(w)
    return bool(q) and _said(w) == sum(q[0]) != q[1]
