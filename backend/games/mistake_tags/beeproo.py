"""Beeping Kangaroo (2.MD.B.6): jumps on a number line, and marks that are more than one apart."""
import re

from backend.games.mistakes import F, rule

_WORDS = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10, 'first': 1, 'second': 2, 'third': 3, 'fourth': 4, 'fifth': 5, 'sixth': 6, 'twos': 2, 'fives': 5, 'tens': 10, 'hundreds': 100}
_N = r'(\d+|' + '|'.join(sorted(_WORDS, key=len, reverse=True)) + r')'


def _clean(w):
    text = re.sub(r'^\s*\d+[.)]\s+', '', w.raw.casefold()); return re.sub(r'(?<=\d),(?=\d{3}\b)', '', text)


def _n(text):
    return int(text) if text.isdigit() else _WORDS[text]


def _said(w):
    found = re.findall(r'\d+', w.kid.replace(',', '')); return int(found[0]) if len(found) == 1 and not re.search(r'[-+*×÷/.=]', w.kid) else None


def _jump(w):
    """One jump on a line: (17, -6). `Start at 17. Jump back 6.` or `Use a number line to find 14 - 8.` None when there is another number."""
    text = _clean(w); twice = re.search(r'(\d+ ?[-+] ?\d+)\b.*?\b(\d+ ?[-+] ?\d+) ?=', text)   # `Find 63 - 20. 63 - 20 = ___` is one jump
    if twice and twice[1].replace(' ', '') == twice[2].replace(' ', ''): text = text[:twice.start(2)]
    if len(re.findall(r'\d+', text)) != 2 or re.search(r'\d[./]\d', text): return None
    m = re.search(r'\b(?:start(?:s|ed)?|is|on|at|from)\b(?: (?:at|on|from|the number))* (\d+)\b.*?\b(?:jump|hop|move|crawl|go|step|walk|slide)(?:s|es)? (?:(back|backward|backwards|left|forward|forwards|right|ahead|on)|to the (left|right))\b\D{0,12}(\d+)', text)
    n = re.search(r'\b(?:start(?:s|ed)?|is|on|at|from)\b(?: (?:at|on|from|the number))* (\d+)\b.*?\b(?:jump|hop|move|crawl|go|step|walk|slide|make|take)s? (\d+)(?: (?:spaces?|jumps?|hops?|steps?|marks?|places?|units?))? (?:(back|backward|backwards|left|forward|forwards|right|ahead|on)|to the (left|right))\b', text)
    if n: way = n[3] or n[4]; q = int(n[1]), int(n[2]) * (-1 if way.startswith('back') or way == 'left' else 1)   # it hops 6 spaces back
    elif m: way = m[2] or m[3]; q = int(m[1]), int(m[4]) * (-1 if way.startswith('back') or way == 'left' else 1)
    else:
        m = 'number line' in text and re.search(r'(\d+) ?([-+]) ?(\d+)', text)
        if not m: return None
        q = int(m[1]), int(m[3]) * (-1 if m[2] == '-' else 1)
    return q if q[1] and q[0] + q[1] >= 0 and w.right in (None, F(q[0] + q[1])) else None


@rule('counts_the_start')
def _(w): q, k = _jump(w), _said(w); return bool(q) and abs(q[1]) > 1 and k == q[0] + q[1] - (1 if q[1] > 0 else -1) and k not in (q[0], abs(q[1]))
def _way(text):
    found = {'right' if a in ('right', 'forward', 'forwards') else 'left' for a in re.findall(r'\b(left|right|forwards?|backwards?|back)\b', text)}
    return found.pop() if len(found) == 1 else None


@rule('hops_forward_for_minus')
def _(w):
    text, q = _clean(w), _jump(w)
    if q and _said(w) is not None: return q[1] < 0 and _said(w) == q[0] - q[1]
    bare = re.fullmatch(r'[^\d+-]*(\d+) ?- ?(\d+) ?=? ?[_?. ]*', text)   # 40 - 10 = ___
    if bare and w.right == int(bare[1]) - int(bare[2]): return int(bare[2]) > 0 and w.says(int(bare[1]) + int(bare[2]))
    minus = 'number line' in text and re.search(r'\b(?:which|what) (?:way|direction)\b', text) and re.findall(r'\d+ ?([-+]) ?\d+', text)   # which way for 45 - 12?
    return minus == ['-'] and _way(w.words) == 'right' and _way(w.answer.casefold()) == 'left'


def _mark(w):
    """A mark some spaces after a number: (20, 3, 5) for the third mark after 20 on a line that goes by 5s."""
    text = _clean(w)
    if not re.search(r'\bline\b|\bmarks?\b|\bhalf ?-?way\b', text): return None
    m = re.search(r'half ?-?way (?:between|from) (\d+) (?:and|to) (\d+)', text)
    if m: a, b = int(m[1]), int(m[2]); return (a, 1, (b - a) // 2) if b - a > 2 and (b - a) % 2 == 0 else None
    m = re.search(r'\b(?:from|(?:starts?|begins?) at) (\d+) (?:and (?:goes |ends? )?)?(?:to|at) (\d+)', text)
    if m:   # the two ends, and marks between them
        a, b = int(m[1]), int(m[2]); between = re.search(rf'\b{_N} (?:equal(?:ly spaced)? )?marks? (?:is |are )?(?:in )?between', text); nth = re.search(rf'\b{_N} mark\b(?! (?:is |are )?(?:in )?between)(?! (?:exactly )?half)', text[between.end():] if between else '')
        if re.search(r'\bhalf ?-?way\b', text) and len(re.findall(r'\d+', text)) == 2: return (a, 1, (b - a) // 2) if b - a > 2 and (b - a) % 2 == 0 else None
        if between and nth and (b - a) % (_n(between[1]) + 1) == 0 and _n(nth[1]) <= _n(between[1]): return a, _n(nth[1]), (b - a) // (_n(between[1]) + 1)
    m = re.search(rf'\b(?:by|in) {_N}(?:s|\'s)?\b.*?\bfirst mark (?:is|says|shows) (\d+)\b.*?\b(?:next|second) mark\b', text)
    if m: return int(m[2]), 1, _n(m[1])
    row = re.search(r'((?:\d+, ?){2,})(?:_+|\?|(?:and )?then (?:a|one|an empty) (?:blank |empty )?mark)', text)   # 0, 10, 20, 30, ___, 50
    if row:
        n = [int(x) for x in re.findall(r'\d+', row[1])]; by = n[1] - n[0]
        return (n[-1], 1, by) if by > 0 and all(y - x == by for x, y in zip(n, n[1:])) else None
    step = re.search(rf'\b(?:(?:counts?|counting|goes|going|skip.counts?|marked|numbered|jumps?|labell?ed)(?: up)? (?:by|in)|(?:each|every|one) (?:space|mark|jump|hop|step)(?: (?!and\b)[a-z]+){{0,4}}? (?:is|means|stands for|counts as|is worth)|\bby) {_N}(?:s|\'s)?\b', text)
    at = re.search(rf'\b{_N}(?:st|nd|rd|th)? (?:tick |equal )?(?:marks?|spaces?|ticks?|hops?|jumps?) (?:after|past|to the right of|right of|from) (\d+)', text)
    return (int(at[2]), _n(at[1]), _n(step[1])) if step and at else None


@rule('every_mark_is_one_more')
def _(w): q = _mark(w); return bool(q) and q[2] > 1 and w.right in (None, F(q[0] + q[1] * q[2])) and _said(w) == q[0] + q[1]
