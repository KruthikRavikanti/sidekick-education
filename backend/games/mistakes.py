"""Which mistake did the child make, and which game is about that very mistake.

A skill can have two games that look at two different mistakes. `library.playable` offers the one testers liked most, so
a child can get the other one's lesson. This file reads the child's own answer instead:

    spot('5.NF.B.3-2', '3 liters are shared by 4 knights. How much each?', '1', answer='3/4', check='3 ÷ 4 = 3/4')
        -> ['shares_with_other_math']
    prefer(rows, '5.NF.B.3-2', ['shares_with_other_math'])     the same games, the one about that mistake first

The same rule as everywhere in Sidekick (backend/lessons/engine/intake.py): a mistake counts only when it gives exactly
what the child wrote. When two mistakes of a skill would give the same answer, or none does, nothing is claimed and the
usual order stays. No model is called and nothing is guessed.

`mistakes.json` names the mistakes of each skill, with examples that the tests run. A finished game says which one it is
about with "mistake" in its meta.json; the games from before December 30, 2026 are named in mistakes.json, so their own
files did not change.
"""
import importlib
import json
import re
from collections import Counter
from fractions import Fraction
from functools import lru_cache
from math import lcm
from pathlib import Path

from backend.lessons.engine import intake
from backend.lessons.engine.checks import check_fact

FILE = Path(__file__).with_name('mistakes.json')
MORE = Path(__file__).with_name('mistake_tags')   # one file for each newer world: <shell>.json with its tags, <shell>.py with the rules they need
_AMOUNT = r'\d+ \d+/\d+|\d+/\d+|\d+\.\d+|\d+'
_NO = re.compile(r"^(no|nope|not(?! sure)|false)\b|^[fn]\W*$|\b(?:can't|cannot|can not|unequal)\b|(?:\bnot|\bnever|n't) (?:\w+ )?(?:possible|allowed|(?:the )?same|equal|true|right|correct)\b"
                 r"|^(?:it|they|that)(?: is| are|'s|'re)?(?: not|n't)\W*$|^i don't think so\b|^(?:they are |they're |it is |it's )?different\W*$", re.I)   # "they are not equal" is a no
_YES = re.compile(r'^(yes|yep|yeah|true)\b|^[ty]\W*$|\b(?:the )?same\b|\bequal\b', re.I)
_MORE, _LESS = re.compile(r'\b(more|greater|bigger|larger|over|above)\b|>', re.I), re.compile(r'\b(less|smaller|under|below|fewer)\b|<', re.I)


@lru_cache(maxsize=1)
def tags():
    found = {skill: list(items) for skill, items in json.loads(FILE.read_text(encoding='utf-8'))['skills'].items()}
    for path in sorted(MORE.glob('*.json')):
        for skill, items in json.loads(path.read_text(encoding='utf-8')).items():
            found.setdefault(skill, []).extend(items)
    return found


def _num(text):
    """intake.num, with -1 1/2 as minus one and a half."""
    match = re.fullmatch(r'\s*[-−]\s*(\d+\s+\d+/\d+)\s*', str(text)); value = intake.num(match[1] if match else text)
    return -value if match and value is not None else value


class Work:
    """One missed problem, read into numbers."""

    def __init__(self, problem, kid, answer='', check=''):
        clean = lambda text: re.sub(r'\s+', ' ', re.sub(r'\{(\d+)\|(\d+)\}', r'\1/\2', str(text or '')).replace('−', '-').replace('–', '-').replace('’', "'").replace('⁄', '/')).strip()
        self.raw = clean(problem)
        self.text = re.sub(r'(\d)\s*/\s*(\d)', r'\1/\2', self.raw.casefold())
        self.kid, self.answer, self.check = re.sub(r'(\d)\s*/\s*(\d)', r'\1/\2', clean(kid)), clean(answer), clean(check)
        self.amounts = re.findall(_AMOUNT, self.text)
        self.fractions = [(int(a), int(b)) for a, b in re.findall(r'(?<![\d.])(\d+)/(\d+)', self.text) if int(b)]
        self.mixed = [(int(w), int(a), int(b)) for w, a, b in re.findall(r'(\d+) (\d+)/(\d+)', self.text) if int(b)]
        found = re.findall(_AMOUNT, re.sub(r'^\D*\d{1,3}(?:,\d{3})+(?!\d)(?=\D*$)', lambda m: m[0].replace(',', ''), self.kid))   # "1,200 m" is one number
        below = len(found) == 1 and re.search(r'(?:^|[=\s])- ?' + re.escape(found[0]), self.kid)   # "x = -3" is -3
        self.k = _num(self.kid) if _num(self.kid) is not None else _num(('-' if below else '') + found[0]) if len(found) == 1 else None
        self.right = _num(self.answer); key = re.findall(_AMOUNT, self.answer.replace(',', '')) if self.right is None and not re.search(r'[<>=]', self.answer) else []
        if len(key) == 1: self.right = _num(('-' if re.search(r'(?:^|\s)- ?' + re.escape(key[0]), self.answer) else '') + key[0])   # "3/4 lb" and "$87" are 3/4 and 87
        self.words = self.kid.casefold()
        self.no, self.yes = bool(_NO.search(self.words)), bool(_YES.search(self.words)) and not _NO.search(self.words)
        self.more, self.less = bool(_MORE.search(self.words)), bool(_LESS.search(self.words))

    def says(self, *values):
        """The child wrote exactly one of these numbers, and it is not the right answer."""
        return self.k is not None and any(value is not None and self.k == value for value in values) and self.k != self.right

    def wrote(self, *texts):
        return self.words.replace(' ', '') in {str(text).replace(' ', '') for text in texts}

    def two(self, signs):
        """`a sign b` in the problem, or else in the answer key's own working: (a, sign, b) as numbers and text."""
        for text in (self.text, re.split('[=≈]', self.check)[0]):
            match = re.search(rf'({_AMOUNT})\s*([{signs}])\s*({_AMOUNT})', text.replace(' x ', ' × ').replace('*', '×'))
            if match:
                return match[1], match[2], match[3]
        return None

    def of(self):
        """`2/3 of 12`, `2/3 of 3/4` or `2/3 × 3/4`: (the part, the amount), as text."""
        match = re.search(rf'(\d+/\d+)\s+of\s+(?:the |a |an )?({_AMOUNT})', self.text)
        if match:
            return match[1], match[2]
        found = self.two('×')
        return (found[0], found[2]) if found else None

    def shaded(self):
        """`4 equal parts, 3 are shaded` or `3 of 4 parts`: (colored, all)."""
        match = re.search(r'\b(\d+) (?:out )?of (?:the |its )?(\d+)\b', self.text)
        if match:
            return int(match[1]), int(match[2])
        parts, colored = re.search(r'\b(\d+) (?:equal |same.size )?(?:parts|pieces|slices|rooms|squares)', self.text), re.search(r'\b(\d+)(?: parts?| pieces?| slices?| rooms?| squares?| of them)? (?:is|are|was|were) (?:shaded|colou?red|lit|painted|eaten)', self.text)
        return (int(colored[1]), int(parts[1])) if parts and colored else None

    def swapped(self):
        """The operation the child used and the one the problem needs, when code can see it: ('-', '/') or None."""
        named = {'added': '+', 'subtracted': '-', 'multiplied': '×', 'divided': '÷', 'adding': '+', 'subtracting': '-', 'multiplying': '×', 'dividing': '÷'}
        plain = (str(self.k), str(self.right)) if None not in (self.k, self.right) else (self.kid, self.answer)   # without the units: "2 lb" is 2
        turned = re.fullmatch(r'(\d+) ?÷ ?(\d+)', re.split('[=≈]', self.check)[0].strip())
        if turned and '/' not in self.kid and int(turned[1]) < int(turned[2]) and self.k == int(turned[2]) - int(turned[1]) != self.right: return '-', '÷'   # 3 pizzas for 4 friends: 4 take away 3
        for name, words in (intake.check_slips(self.check, *plain) if self.check else []) or intake.slips(self.raw, self.kid):
            match = re.match(r'(added|subtracted|multiplied|divided)\b.*?\b(?:instead of|where the problem needs) (adding|subtracting|multiplying|dividing)', words)
            if match and name.endswith('_instead'):
                worked = re.search(r'\(worked (.+?) in place of', words)
                if not worked and match[2] == 'dividing' and self.fractions and not re.search(r'÷|\d / \d|\bdivide', self.raw): continue   # "6 cups, 2/3 cup each" has no 2 ÷ 3 in it
                if worked and self.k is not None and check_fact(f'{worked[1]} = {self.k}') is not True: continue   # 15 ÷ 4 is 3.75. A child who writes 4 did not divide, it only rounds to 4
                return named[match[1]], named[match[2]]
        return None


F = intake.num
RULES = {}


def rule(name):
    def keep(function):
        assert name not in RULES, f'two rules are called {name}'
        RULES[name] = function
        return function
    return keep


# ---- grade 3: what a fraction is
_ODD_PART = re.compile(r"\b(?:not|un|n't)[- ]?(?:all )?(?:equal|the same size)|uneven|different sizes|(?<!which )\b(?:part|piece|slice|section|share)s? (?:is|are|looks?) (?:much |a lot |way )?(?:bigger|larger|smaller|longer|shorter|wider|long|short|big|small|huge|tiny)\b")
@rule('parts_need_not_be_equal')
def _(w):
    if _ODD_PART.search(w.text) and re.search(r'\d/\d|\bhal(?:f|ves)\b|\b(?:third|fourth|quarter|fifth|sixth|eighth)s?\b', w.text) and (w.yes and re.match(r'(?:no|false)\b', w.answer.casefold()) or w.words == 'both' and w.answer and 'both' not in w.answer.casefold()): return True
    return bool(re.search(r'\b(?:not|un)[- ]?(?:all )?(?:equal|the same size)|uneven', w.text)) and (w.yes or (w.k is not None and not w.no))
@rule('wrong_number_of_pieces')
def _(w):
    match = re.search(r'\b(\d+) equal (?:parts|pieces)', w.text)
    return bool(match) and w.k is not None and w.k != Fraction(1, int(match[1])) and (w.k.numerator == 1 or w.k == int(match[1])) and w.right == Fraction(1, int(match[1]))
@rule('top_and_bottom_swapped')
def _(w):
    seen, tells = w.shaded(), re.search(r'\bwhat does the (\d+) (?:in|of) (\d+)/(\d+) (?:tell|mean|show)', w.text)
    if seen and seen[0] != seen[1] and w.wrote(f'{seen[1]}/{seen[0]}'): return True
    if tells: return tells[1] == tells[3] != tells[2] and bool(re.search(r'\b(?:shaded|colou?red|eaten|taken|lit)\b', w.words)) and not re.search(r"\bnot\b|n't|\bun|\bleft\b", w.words)
    if not w.fractions: return False
    a, b = w.fractions[-1]
    times = re.fullmatch(r'(\d+) ?[×x*] ?1/(\d+)', w.words), re.fullmatch(r'(\d+) ?[×x*] ?1/(\d+)', w.answer.replace(' of ', ' × '))
    if all(times): return times[0][1] == times[1][2] and times[0][2] == times[1][1] != times[1][2]   # 8 × 1/4 for 4 × 1/8
    if w.right and w.right.numerator > 1 and (1, w.right.denominator) in w.fractions and w.k == 1 / w.right: return w.k != w.right   # 4 slices of 1/5 as 5/4
    copies = re.search(r'\b(\d+) (?:copies|pieces) of 1/(\d+)', w.text)
    return w.says(Fraction(int(copies[2]), int(copies[1])) if copies else b if re.search('how many', w.text) or '?' in w.text else Fraction(b, a) if a else None)
@rule('three_and_four')
def _(w):
    tells = re.search(r'\bwhat does the (\d+) (?:in|of) (\d+)/(\d+) (?:tell|mean|show)', w.text)
    if tells: return tells[1] == tells[3] != tells[2] and bool(re.search(r'\bnot (?:shaded|colou?red|eaten|lit)\b|\bunshaded\b|\bwhite\b|\bplain\b|\bleft\b', w.words))
    seen = w.shaded(); plain = r'(?:white|plain|blank|unshaded|uncolou?red|dark|empty|not (?:shaded|colou?red|painted|lit)|left)'
    if len(set(w.fractions)) == 1:   # 3/4: three shaded and four not, so seven parts in all
        (a, b), said = w.fractions[0], [int(n) for n in re.findall(r'(?<![\d/])\d+(?![\d/])', w.words)]
        if a < b and re.search(rf'how many\b.*\b{plain}', w.text) and (said == [a, b] or said == [b] and not re.search('how many.*how many', w.text)) and [int(n) for n in re.findall(r'\d+', w.answer)] != said: return True
        if a < b and re.search(r'how many (?:equal )?(?:parts|pieces|slices|rooms|squares|sections|boxes)', w.text) and not re.search(plain, w.text) and w.says(Fraction(a + b)) and w.right in (None, b): return True
        if a < b and w.yes and re.search(r'\btrue\b|\bcorrect\b|\bright\b', w.text) and re.search(rf'\b{a} (?:[a-z]+ )?[a-z]+ and {b} (?:{plain})', w.text): return True
    return bool(seen and seen[1] > seen[0] and w.says(Fraction(seen[0], seen[1] - seen[0]))) or bool(w.fractions and re.search(rf'\b{w.fractions[-1][0]} and {w.fractions[-1][1]}\b', w.words))
@rule('colored_parts_counted_twice')
def _(w):
    seen, key = w.shaded(), re.fullmatch(r'(\d+)/(\d+)', w.answer.strip())
    if key and not w.fractions:   # any words, any things: the key says 5/6, the problem has a 5 and a 6, and the child wrote 5/11
        a, b = int(key[1]), int(key[2]); return {str(a), str(b)} <= set(re.findall(r'(?<![\d./])\d+(?![\d./])', w.text)) and w.wrote(f'{a}/{a + b}')
    return bool(seen) and w.says(Fraction(seen[0], seen[0] + seen[1]))
@rule('same_fraction_same_amount')
def _(w): return bool(re.search(r'\b(?:small|large|big|bigger|giant|tiny)\b|\b(?:mile|yard|meter)s?\b.*\b(?:foot|feet|inch|inches|cm|centimeters?)\b', w.text)) and not re.search(r"what(?: is|'s) left|the rest|\bcan \d", w.text) and w.yes
_NAMED = {'halves': 2, 'thirds': 3, 'fourths': 4, 'quarters': 4, 'fifths': 5, 'sixths': 6, 'sevenths': 7, 'eighths': 8, 'ninths': 9, 'tenths': 10, 'twelfths': 12}
@rule('counts_marks')
def _(w):
    marks, named = re.search(r'\b(\d+) (?:marks|ticks|tick marks|dots|posts)\b', w.text), re.search(rf"\b({'|'.join(_NAMED)})\b", w.text)
    if marks and re.search(r'\b(?:counting|with|including) (?:the )?0 and 1\b|\b0 and 1 (?:have|get|are) marks', w.text) and w.right == Fraction(1, int(marks[1]) - 1 or 1): return w.says(Fraction(1, int(marks[1])))
    if named and re.search(r'how many (?:equal )?(?:parts|spaces)', w.text) and w.right == _NAMED[named[1]]: return w.says(w.right + 1)   # five marks for fourths
    match = re.search(r'\b(\d+) equal (?:parts|spaces)', w.text); return bool(match) and w.says(Fraction(1, int(match[1]) + 1), Fraction(1, int(match[1]) - 1) if int(match[1]) > 1 else None)
_EVEN = r'(?:the )?(?:same (?:size|length|width)|equal|even)'
@rule('uneven_spaces')
def _(w):
    if not re.search(r'number line|\b(?:from |between )?0 (?:to|and) 1\b', w.text) or not re.search(r'\b(?:space|part|piece|section|mark|jump)s?\b', w.text): return False
    key = w.answer.casefold()
    if re.search(r'\b(?:last|first|end)\b', w.text) and re.search(r'\b(?:longer|shorter|bigger|smaller|wider|larger|same)\b', w.text) and re.search(r'\b(?:same|equal|neither)\b', key): return bool(re.search(r'\b(?:longer|shorter|bigger|smaller|wider|larger|long|big|wide|huge|last|first)\b', w.words)) and not re.search(r'same|equal', w.words)
    if re.search(rf'\b(?:have to|must|need to|should|do|are)\b.*\bbe {_EVEN}', w.text) and not re.search(r"\bnot\b|n't", w.text) and re.match(r'(?:yes|true)\b', key): return w.no
    if not w.yes or not re.match(r'(?:no|false)\b', key): return False
    if re.search(r'\b(?:short|small|tiny|little|narrow)\b.*\b(?:long|big|huge|wide|large)\b|\b(?:long|big|huge|wide|large)\b.*\b(?:short|small|tiny|little|narrow)\b|\b(?:last|first) (?:space|part|piece|section) (?:is|can be|may be|looks) (?:much |a lot )?(?:longer|bigger|wider|larger|shorter|smaller)|\buneven|\bnot (?:equal|even|the same)', w.text): return True
    long, marks = [int(n) for n in re.findall(r'\b(\d+) ?(?:cm|centimeters?|inches|inch|in|squares|boxes|blocks|feet|ft|units)\b', w.text)], re.search(r'\bmarks? (?:\w+ ){0,3}?at ((?:\d+(?: ?[a-z]+)?(?:, and |, | and )?){2,})', w.text)
    at = [int(n) for n in re.findall(r'\d+', marks[1])] if marks else []   # marks at 1, 2 and 3 cm on a line of 20 cm: the last space is huge
    return bool(long and at) and at == sorted(at) and max(long) - at[-1] > 1.5 * max(b - a for a, b in zip([0] + at, at))
@rule('counts_zero_as_one')
def _(w):
    key, jumps = re.fullmatch(r'(\d+)/(\d+)', w.answer.strip()), re.search(r'\b(\d+) (?:jumps?|hops?|steps?|times|spaces?)\b|\b(\d+)(?:st|nd|rd|th) mark\b', w.text)
    if key and jumps and int(jumps[1] or jumps[2]) == int(key[1]) > 2 and re.search(r'\b0\b|number line', w.text) and w.wrote(f'{int(key[1]) - 1}/{key[2]}'): return True   # from 2 jumps on: one jump less is 1/8, and that is also just the size of a jump
    return bool(w.fractions) and w.fractions[-1][0] > 0 and w.says(Fraction(w.fractions[-1][0] - 1, w.fractions[-1][1]))
@rule('cuts_by_the_top_number')
def _(w):
    if len(set(w.fractions)) == 1 and w.yes and re.match(r'(?:no|false)\b', w.answer.casefold()):   # "He cuts the line into 5 equal parts to mark 5/8. Is that right?"
        (a, b), cut = w.fractions[0], re.search(r'\b(?:cuts?|splits?|divides?|makes?|draws?|needs?|breaks?)\b.*?\b(\d+) (?:equal |even |same.size )?(?:parts|spaces|pieces|sections|jumps)\b', re.sub(r'\d+/\d+', '', w.text))
        return bool(cut) and int(cut[1]) == a != b
    return bool(w.fractions and re.search(r'(?:how many|_{2,}|\bwhat number of) (?:equal |even |same.size )?(?:parts|spaces|pieces|sections)', w.text)) and w.says(Fraction(w.fractions[-1][0])) and w.right == w.fractions[-1][1]
@rule('fractions_stop_at_one')
def _(w):
    if len(w.fractions) == 1 and w.fractions[0][0] > w.fractions[0][1]:   # 7/6 between 0 and 1, or not on the line at all
        if re.search(r'\bbetween which\b', w.text) and re.fullmatch(r'0 ?(?:and|&|,|-) ?1', w.words) and not re.match(r'0\b', w.answer): return True
        if w.no and _YES.search(w.answer) and re.search(r'\bcan you put\b.*number line|\bto the right of 1\b|\b(?:greater|more|bigger) than 1\b', w.text): return True
    return any(a > b for a, b in w.fractions) and (bool(re.search(r'less than 1|before 1|below 1|between 0 and 1', w.words)) or bool(re.search(r"not (?:possible|a number)|can't|cannot", w.words)))
@rule('whole_line_is_one')
def _(w):
    match = re.search(r'from 0 to (\d+)', w.text)
    if not match:   # a trail of 2 miles with a post every 1/6 mile: 9 posts are 9/6, not 9/12
        match = re.search(r'\b(\d+) (?:miles?|feet|yards?|meters?|kilometers?|inches|units|wholes) long\b', w.text)
        return bool(match) and int(match[1]) > 1 and bool(re.search(r'\b(?:every|each) 1/\d+', w.text)) and bool(w.right) and w.right > 1 and '/' in w.kid and w.says(w.right / int(match[1]))
    if int(match[1]) < 2: return False
    size, aim = int(match[1]), [Fraction(a, b) for a, b in w.fractions] or ([w.right] if w.right else [])
    return bool(aim) and w.says(*([aim[-1] * size] if w.fractions else []), w.right / size if w.right and w.right.denominator > 1 else None)   # with no fraction in the problem only the answer can be too small


# ---- equal fractions and comparing
def _pair(w):
    return w.fractions[:2] if len(w.fractions) >= 2 else None
@rule('bigger_numbers_are_more')
def _(w):
    pair = _pair(w)
    if not pair or Fraction(*pair[0]) != Fraction(*pair[1]): return False
    big = max(pair, key=lambda f: f[1]); return w.no or w.wrote(f'{big[0]}/{big[1]}')
@rule('look_alike_is_equal')
def _(w):
    pair = _pair(w)
    asked = re.search(r'\b(?:equal to|same (?:point|size|amount) as|equivalent to) (\d+)/(\d+)', w.text)   # which fraction is equal to 2/3: 2/6 or 4/6?
    if asked and re.search(r'\bwhich\b', w.text) and len(w.fractions) >= 3:
        aim, said = (int(asked[1]), int(asked[2])), re.fullmatch(r'(\d+)/(\d+)\.?', w.words.replace(' ', ''))
        return bool(said) and w.right == Fraction(*aim) and (int(said[1]), int(said[2])) in w.fractions and int(said[1]) == aim[0] and int(said[2]) != aim[1]
    if pair and re.fullmatch(r'\s*=\s*', w.words) and re.search(r'[_○□]', w.text) and len(w.fractions) == 2: return pair[0][0] == pair[1][0] and pair[0][1] != pair[1][1]   # 2/8 ___ 2/6
    return bool(pair) and pair[0][0] == pair[1][0] and pair[0][1] != pair[1][1] and w.yes
@rule('whole_as_its_top')
def _(w): return any(a == b and w.says(Fraction(a)) for a, b in w.fractions) or (any(a == b for a, b in w.fractions) and w.no)
@rule('three_as_three_thirds')
def _(w):
    claim = re.search(r'(?<![\d./])(\d+) ?= ?\1/\1(?!\d)|(?<![\d./])(\d+)/\2 ?= ?\2(?![\d./])', w.text)   # true or false: 5 = 5/5
    if claim: return int(claim[1] or claim[2]) > 1 and w.yes and bool(re.match(r'(?:false|no)\b', w.answer.casefold()))
    match = re.search(r'\bwrite (\d+) as a fraction', w.text)
    if match: return int(match[1]) > 1 and w.wrote(f'{match[1]}/{match[1]}', f'1/{match[1]}')
    match = re.search(r'(?<![\d./])(\d+) ?= ?\1/ ?[?_]+', w.text)   # 6 = 6/__
    if match: return int(match[1]) > 1 and w.right == 1 and w.says(Fraction(int(match[1])))
    match = re.search(r'\bequal to (\d+)(?![\d./])', w.text)   # which fraction is equal to 4: 4/4, 4/1 or 1/4
    if match: n = int(match[1]); return n > 1 and w.right == n and (n, n) in w.fractions and w.wrote(f'{n}/{n}')
    match, said = re.search(r'\b(\d+) whole\b', w.text), dict(re.findall(r'\b([a-z]+) says[^.?]*?(\d+/\d+)', w.text))   # 5 whole pies: Ana says 5/1, Ben says 5/5
    names = [next((name for name in said if re.search(rf'\b{name}\b', text)), None) for text in (w.words, w.answer.casefold())]
    return bool(match) and int(match[1]) > 1 and len(said) == 2 and None not in names and said[names[0]] == f'{match[1]}/{match[1]}' and F(said[names[1]]) == int(match[1])
def _picked(w):
    pair = _pair(w)
    if not pair or Fraction(*pair[0]) == Fraction(*pair[1]): return None
    low, high = sorted(pair, key=lambda f: Fraction(*f)); asked_small = bool(re.search(r'smaller|less|least', w.text))
    right, other = (low, high) if asked_small else (high, low)
    return (right, other) if w.wrote(f'{other[0]}/{other[1]}') else None
@rule('bigger_bottom_is_bigger')
def _(w):
    p, c = _picked(w), _claim(w); a, b = map(_top_bottom, c) if c else (None, None)
    return bool(p) and p[0][0] == p[1][0] or bool(a and b) and a[0] == b[0] and a[1] > b[1]
_SMALLEST = r'\b(?:smaller|less|least|lesser|fewer|shorter|shortest|lighter|closer|nearer|smallest)\b'
_COMPARE = r'\b(?:which|who|whose|compare|greater|greatest|more|most|bigger|larger|longer|farther|further|taller|heavier|faster)\b|' + _SMALLEST
def _claim(w):
    """Two numbers are compared, in any wording. What the child says is the greater one, then the other: ('3/8', '5/8'), or None.
    Reads "3/8 ___ 5/8" with "<" or ">", "Which is greater", "Who ran farther?" with a name, and "True or false? 7/8 > 4/8"."""
    number = r'(?<![\d./])(?:\d+/\d+|\d*\.\d+)(?![\d/])'; found = list(re.finditer(number, w.text)); names = [m[0] for m in found]
    if w.mixed or len(set(names)) != 2 or len(names) != 2: return None
    a, b = names; between = w.text[found[0].end():found[1].start()].strip(); said = w.words.strip(' .!')
    if re.fullmatch(r'<|>|(?:is )?(?:greater|bigger|more|less|smaller) than', between):
        yes, no = re.fullmatch(r'(?:t|true|yes)\b.*', said), re.fullmatch(r'(?:f|false|no)\b.*', said); up = between == '>' or 'greater' in between or 'more' in between or 'bigger' in between
        if no and F(a) == F(b): return None
        return ((a, b) if up == bool(yes) else (b, a)) if yes or no else None
    whole = re.fullmatch(rf'({number}) ?([<>]) ?({number})', said)
    if whole and {whole[1], whole[3]} == {a, b}: return (whole[1], whole[3]) if whole[2] == '>' else (whole[3], whole[1])
    if re.fullmatch(r'[_○◯□◻?.\s]*(?:and|or|,)?[_○◯□◻?.\s]*', between) and re.fullmatch(r'<|>|(?:is )?(?:greater|less|more) than', said): return (a, b) if said == '>' or 'greater' in said or 'more' in said else (b, a)
    if not re.search(_COMPARE, w.text) or re.search(r'\b(?:same|equal|both|neither|tie|no|not)\b', said): return None
    small = bool(re.search(_SMALLEST, w.text)); pick = None
    if said in names: pick = said
    elif re.fullmatch(r"[a-z][a-z' ]*(?: [a-z0-9])?", said) and len(said) < 30:
        name = re.sub(r"^(?:the|his|her) |(?:'s)? ?(?:did|does|ran|ate|has)?$", '', said); homes = [n for n in names if name and any(n in c and len(re.findall(number, c)) == 1 and re.search(rf'\b{re.escape(name)}\b', c) for c in re.split(r'(?<!\d)[.!?;,]|[.!?;,](?!\d)|\b(?:and|but|while)\b', w.text))]
        pick = homes[0] if len(homes) == 1 else None
    return None if pick is None else (pick, b if pick == a else a) if not small else (b if pick == a else a, pick)
def _top_bottom(text): return tuple(map(int, text.split('/'))) if '/' in text else None
@rule('smaller_top_is_bigger')
def _(w): p = _claim(w); a, b = map(_top_bottom, p) if p else (None, None); return bool(a and b) and a[1] == b[1] and a[0] < b[0]
def _blank(w):
    """2/3 = ?/12 gives (2, 3, None, 12); 3/4 = 9/? gives (3, 4, 9, None)."""
    m = re.search(r'(\d+)/(\d+) ?= ?(?:[?_□]+/(\d+)|(\d+)/[?_□]+)', w.text.replace(' / ', '/'))
    if m: return int(m[1]), int(m[2]), int(m[4]) if m[4] else None, int(m[3]) if m[3] else None
    n = re.search(r'\bhow many (fourths|sixths|eighths|ninths|tenths|twelfths|fifteenths|hundredths)\b', w.text)   # 1/3 of the cake is the same as how many twelfths?
    b = {'fourths': 4, 'sixths': 6, 'eighths': 8, 'ninths': 9, 'tenths': 10, 'twelfths': 12, 'fifteenths': 15, 'hundredths': 100}[n[1]] if n else 0
    return (*w.fractions[0], None, b) if n and len(w.fractions) == 1 and b % w.fractions[0][1] == 0 and re.search(r'same|equal|equivalent|=', w.text) else None
@rule('adds_the_same_number')
def _(w): q = _blank(w); return bool(q) and w.says(Fraction(q[0] + q[3] - q[1]) if q[3] else Fraction(q[1] + q[2] - q[0]))
@rule('only_doubles')
def _(w): q = _blank(w); return bool(q) and (2 * q[1] != q[3] if q[3] else 2 * q[0] != q[2]) and (w.says(Fraction(2 * q[0]) if q[3] else Fraction(2 * q[1])) or w.no)
@rule('more_pieces_is_more')
def _(w):
    pair = _pair(w)
    if not pair or Fraction(*pair[0]) != Fraction(*pair[1]): return False
    many, few, p = max(pair, key=lambda f: f[1]), min(pair, key=lambda f: f[1]), _claim(w)
    if p and _top_bottom(p[0]) == many: return True
    if re.search(r'\b(?:cut|split|divided|folded)\b', w.text) and re.search(r'\bmore\b.*\bless\b|\bless\b.*\bmore\b', w.text) and w.fractions[-1] == many: return w.more and not w.less and not w.no
    return w.wrote(f'{many[0]}/{many[1]}') or bool(re.search(rf'{many[0]}/{many[1]} (?:is )?(?:more|bigger|greater)', w.words)) or bool(re.search('more pieces', w.words) and not w.less)
@rule('smaller_pieces_is_less')
def _(w):
    pair = _pair(w)
    if not pair or Fraction(*pair[0]) != Fraction(*pair[1]): return False
    many, few = max(pair, key=lambda f: f[1]), min(pair, key=lambda f: f[1]); p = _claim(w)
    if p and _top_bottom(p[0]) == few: return True
    if re.search(r'\b(?:cut|split|divided|folded)\b', w.text) and re.search(r'\bmore\b.*\bless\b|\bless\b.*\bmore\b', w.text) and w.fractions[-1] == many: return w.less and not w.more and not w.no   # 1/2 is cut again and is 4/8 now: more, less or the same?
    return w.wrote(f'{few[0]}/{few[1]}') or bool(re.search(rf'{many[0]}/{many[1]} (?:is )?(?:less|smaller)', w.words)) or bool(re.search('smaller pieces|pieces are smaller', w.words))
@rule('compares_only_tops')
def _(w):
    pair = _pair(w)
    if not pair or Fraction(*pair[0]) == Fraction(*pair[1]) or pair[0][1] == pair[1][1]: return False
    p = _claim(w); a, b = map(_top_bottom, p) if p else (None, None)
    if a and b: return a[0] > b[0] and Fraction(*a) < Fraction(*b)   # by the tops 5/10 beats 4/5
    return (w.yes or w.words.strip() == '=') and not re.search(r'\btrue\b', w.text) and all(d - n == 1 for n, d in pair)   # 2/3 and 5/6: both are one piece away
@rule('cannot_change_the_bottom')
def _(w):   # a bare "no" or "false" only counts when the problem asks whether they CAN be compared or changed
    pair = _pair(w); return bool(pair) and pair[0][1] != pair[1][1] and w.no and bool(re.search(r"\b(?:can't|cannot|can not|not possible|not allowed)\b", w.words) or re.search(r'\b(?:can|could|possible)\b', w.text))
def _half(w):
    pair = [f for f in w.fractions if f != (1, 2)]
    return pair[0] if len(pair) == 1 and re.search(r'1/2|one half|half', w.text) and Fraction(*pair[0]) != Fraction(1, 2) else None
@rule('half_is_always_five')
def _(w):
    top = re.search(r'(?<![\d/])[?_]+ ?/ ?(\d+) ?= ?1/2(?![\d/])|(?<![\d/])1/2 ?= ?[?_]+ ?/ ?(\d+)', w.text)   # ___/8 = 1/2
    if top: return int(top[1] or top[2]) != 10 and w.says(Fraction(5))
    f, picked = _half(w), _picked(w)
    if picked: a, b = ((x[0] > 5) - (x[0] < 5) for x in picked); return bool(re.search(r'\b1/2\b|\bhalf\b', w.text)) and 10 not in (picked[0][1], picked[1][1]) and a * b == -1 and (a < 0) != bool(re.search(r'smaller|less|least', w.text))   # 3/5 or 6/14: 3 is under 5 and 6 is over it
    if not f or f[1] == 10: return False
    over, fives = Fraction(*f) > Fraction(1, 2), (f[0] > 5) - (f[0] < 5)
    said = 1 if w.more else -1 if w.less else 0 if w.yes or 'half' in w.words or w.words == '=' else None
    return said is not None and said == fives and said != (1 if over else -1)
@rule('no_feel_for_half')
def _(w):
    f = _half(w)
    if f: over = Fraction(*f) > Fraction(1, 2); return ((w.less and over) or (w.more and not over)) and not RULES['half_is_always_five'](w)
    return bool(_picked(w)) and not RULES['half_is_always_five'](w)
@rule('whole_shrank')
def _(w):
    if not re.search(r"of what(?: is|'s| was) left|of (?:the|her|his|their) (?:rest|remaining)|\b(?:that|which) (?:is|are|was|were) (?:still )?left", w.text): return False
    named = {'half': (1, 2), 'halves': (1, 2), 'third': (1, 3), 'fourth': (1, 4), 'quarter': (1, 4)}
    parts = [tuple(map(int, x.split('/'))) if '/' in x else named[x] for x in re.findall(r'(?<![\d.])\d+/[1-9]\d*|\bhalf\b|\b(?:a|one)[ -](?:third|fourth|quarter)\b', w.text) for x in [re.sub(r'^(?:a|one)[ -]', '', x)]]
    if len(parts) < 2: return False
    a, b = Fraction(*parts[0]), Fraction(*parts[1]); whole = a + b == 1
    if w.says(1 - a - b, a + b) or bool(re.search(r'\b(nothing|none|all of it|all gone)\b', w.words)) or (w.yes and 'same' in w.text): return True
    if whole and w.yes and re.search(r'\b(?:finish(?:ed)?|all gone|empty|the whole|everything|all of (?:it|the|her|his))\b', re.split(r'(?<=[.!]) ', w.text)[-1]): return True
    amounts = [Fraction(n) for n in re.findall(r'(?<![\d/.])\d+(?![\d/]|\.\d)', w.text)]   # 24 cookies: half, then half of the rest
    if len(amounts) != 1: return False
    n = amounts[0]; slip = {(1 - a - b) * n if re.search(r'\bleft\b|\bstill\b|\bnow\b', re.split(r'(?<=[.!]) ', w.text)[-1]) else (a + b) * n} - {n, a * n, b * n, (1 - a) * n, a * b * n}   # 16 for 16 cookies can be copied
    return w.right is not None and w.right != n and w.says(*slip)


# ---- adding, taking away, mixed numbers
def _like(w, sign):
    q = w.two(sign)
    if not q or not all(re.fullmatch(r'\d+/\d+', x) for x in (q[0], q[2])): return None
    (a, b), (c, d) = (map(int, x.split('/')) for x in (q[0], q[2])); return a, b, c, d
@rule('adds_the_bottoms')
def _(w): q = _like(w, '+'); return bool(q) and w.says(Fraction(q[0] + q[2], q[1] + q[3]))
@rule('takes_away_but_adds_bottoms')
def _(w): q = _like(w, '-'); return bool(q) and w.says(Fraction(q[0] - q[2], q[1] + q[3]))
def _parts(text):
    m = re.fullmatch(r'(\d+) (\d+)/(\d+)', text) or re.fullmatch(r'()(\d+)/(\d+)', text) or re.fullmatch(r'(\d+)()()', text)
    return (int(m[1] or 0), int(m[2] or 0), int(m[3] or 1)) if m else None
def _sum(w, sign):
    q = w.two(sign); a, b = (_parts(q[0]), _parts(q[2])) if q else (None, None)
    return (a, b) if a and b and (a[0] or b[0]) else None
@rule('small_part_from_big_part')
def _(w):
    q = _sum(w, '-')
    if not q: return False
    (a, n, d), (b, m, e) = q; x, y = Fraction(n, d), Fraction(m, e); return x < y and w.says(a - b + y - x)
@rule('digits_run_together')
def _(w):
    for sign in '+-':
        q = _sum(w, sign)
        if q:
            real = [p[0] + Fraction(p[1], p[2]) for p in q]; run = [Fraction(int(f'{p[0]}{p[1]}'), p[2]) if p[0] and p[1] else r for p, r in zip(q, real)]
            make = (lambda x, y: x + y) if sign == '+' else (lambda x, y: x - y)
            if sign == '-' and w.k == real[0] - real[1] + 1: return False   # 4 3/8 - 2 4/8 = 2 7/8: opened a whole and forgot that it is gone
            if w.says(*[make(x, y) for x, y in ((run[0], run[1]), (run[0], real[1]), (real[0], run[1])) if (x, y) != tuple(real)]): return True
    match = re.search(r'\b(\d+) (\d+)/(\d+)\b', w.text)
    return bool(match and re.search('improper|as a fraction|how many', w.text)) and w.says(Fraction(int(match[1] + match[2]), int(match[3])), Fraction(int(match[1] + match[2])))
@rule('loses_the_new_whole')
def _(w):
    q = _sum(w, '+')
    if not q: return False
    (a, n, d), (b, m, e) = q; part = Fraction(n, d) + Fraction(m, e); return part >= 1 and w.says(a + b + part - 1)


# ---- times and tenths
@rule('multiplies_top_and_bottom')
def _(w): q = w.of(); return bool(q) and any('/' in x for x in q) and any(x.isdigit() for x in q) and w.says(next(F(x) for x in q if '/' in x))
@rule('times_as_a_mixed_number')
def _(w):
    claim = re.search(r'(?<![\d./])(\d+) ?[×x] ?(\d+/\d+) ?= ?\1 \2(?!\d)', w.text)   # true or false: 6 × 3/4 = 6 3/4
    if claim: return w.yes and bool(re.match(r'(?:false|no)\b', w.answer.casefold()))
    q = w.two('×'); return bool(q) and any(re.fullmatch(r'\d+/\d+', x) for x in (q[0], q[2])) and any(x.isdigit() for x in (q[0], q[2])) and w.says(F(q[0]) + F(q[2]))
@rule('a_whole_for_everyone')
def _(w): q = w.two('×'); return bool(q) and w.says(next((F(x) for x in (q[0], q[2]) if x.isdigit()), None))
def _tenths(w): m = re.search(r'(\d+)/10 ?= ?[?_]+/100', w.text) or re.search(r'\bhow many hundredths (?:are |is )?(?:in|the same as|equal to) (\d+) tenths?\b', w.text); return int(m[1]) if m else None
@rule('tenths_as_hundredths')
def _(w): return _tenths(w) is not None and w.says(Fraction(_tenths(w)))
@rule('thirty_is_more_than_three')
def _(w): pair = _pair(w); return bool(pair) and {pair[0][1], pair[1][1]} == {10, 100} and Fraction(*pair[0]) == Fraction(*pair[1]) and (w.no or any(b == 100 and w.wrote(f'{a}/{b}') for a, b in pair) or not w.yes and bool(_claim(w)) and _top_bottom(_claim(w)[0])[1] == 100)   # also 3/10 < 30/100, or the name of the one with 30/100
@rule('hundredths_as_tenths')
def _(w): f = w.fractions[-1] if w.fractions else None; return bool(f) and f[1] == 100 and f[0] < 10 and w.says(Fraction(f[0], 10))
@rule('top_and_bottom_as_digits')
def _(w): f = w.fractions[-1] if w.fractions else None; return bool(f) and f[1] in (10, 100) and w.wrote(f'{f[0]}.{f[1]}', f'0.{f[0]}{f[1]}', f'.{f[0]}{f[1]}')
def _decimal(w): found = re.findall(r'\d*\.\d+', w.text); return found[0] if found else None
@rule('mixes_tenths_and_hundredths')
def _(w): d = _decimal(w); return bool(d) and w.says(F(d) * 10, F(d) / 10) and not RULES['point_five_after_five'](w)
@rule('point_five_after_five')
def _(w):
    d = _decimal(w); n = int(d.split('.')[1]) if d and d.startswith(('0.', '.')) else None
    if n is not None and (re.search(rf'between {n} and {n + 1}\b|(?:after|past|near) {n}\b', w.words) or w.wrote(n)): return True
    if not d or not d.split('.')[1].strip('0') or 'between' not in w.text or re.search(r'\b(?:tenth|hundredth)s?\b', w.text): return False
    after = {int(d.split('.')[1]), int(d.split('.')[1][0])} - {0, int(d.split('.')[0] or 0)}   # 0.5: 5. 0.25: 25 or 2
    said = re.search(r'^\D*(\d+) ?(?:and|&|,|to|-) ?(\d+)\D*$', w.words); put = re.search(rf'{re.escape(d)}\b.*?\bbetween (\d+) and (\d+)\b', w.text)
    if said and len(set(re.findall(r'\d*\.\d+', w.text))) == 1: return int(said[1]) in after and int(said[2]) == int(said[1]) + 1
    return bool(put and w.yes and _NO.search(w.answer) and int(put[1]) in after and int(put[2]) == int(put[1]) + 1)   # Kim puts 0.3 between 3 and 4. Is Kim right?
@rule('every_mark_is_one_step')
def _(w):
    mark = re.search(r'\b(?:marks?|posts?|lines?|ticks?|dots?) (?:at |for )?(?:every|each) 1/(\d+)', w.text); sizes = {b for a, b in w.fractions if a == 1}
    if not mark: return False
    m = int(mark[1]); steps = [b for b in sizes if b < m and m % b == 0]; move = r'(?:jumps?|steps?|hops?|turns?|leaps?)'
    if len(steps) != 1 or len(sizes) != 2 or w.right is None: return False
    if re.search(rf'\bhow many (?:\w+ )?{move}\b', w.text): return w.right.denominator == 1 and w.says(w.right * m / steps[0])
    n = re.findall(rf'(?<![\d/])(\d+) (?:\w+ )?{move}\b', w.text); return len(set(n)) == 1 and w.right == Fraction(int(n[0]), steps[0]) and w.says(Fraction(int(n[0]), m))
def _named(w, name): return any(slip == name for slip, _ in intake.slips(w.raw, w.kid))
@rule('longer_is_bigger')
def _(w): p = _claim(w); return len(p[0].split('.')[1]) > len(p[1].split('.')[1]) and F(p[0]) < F(p[1]) if p and '/' not in ''.join(p) else _named(w, 'longer_is_bigger')
@rule('shorter_is_bigger')
def _(w):
    p = _claim(w)
    if p and '/' not in ''.join(p): return len(p[0].split('.')[1]) < len(p[1].split('.')[1]) and F(p[0]) < F(p[1])
    asked, wrote = re.findall(r'\d*\.\d+', w.text), re.findall(r'\d*\.\d+', w.kid)
    if len(asked) > 2 and sorted(asked) == sorted(wrote) and re.search(r'\border\b|least to greatest|greatest to least', w.text):   # a whole list, put in order the same way
        down = bool(re.search(r'(?:greatest|largest|biggest|most) to', w.text)); right = sorted(asked, key=F, reverse=down)
        return wrote != right and wrote == sorted(asked, key=lambda t: (-len(t.split('.')[1]), F(t)), reverse=down)
    return _named(w, 'shorter_is_bigger')
def _signs(w):
    found = re.findall(r'\d*\.\d+', w.text); return found[:2] if len(found) == 2 else None
@rule('end_zero_makes_more')
def _(w): q = _signs(w); p = _claim(w); return bool(q) and F(q[0]) == F(q[1]) and q[0] != q[1] and not w.yes and (p[0] == max(q, key=len) if p else w.no or w.wrote(max(q, key=len)))
@rule('zeros_never_matter')
def _(w): q = _signs(w); return bool(q) and F(q[0]) != F(q[1]) and q[0].replace('0', '') == q[1].replace('0', '') and (w.words.strip() in ('=', 'equal') or w.yes)


# ---- grade 5
@rule('changes_only_the_bottom')
def _(w):
    pair, said = _pair(w), re.findall(r'(\d+)/(\d+)', w.kid)
    return bool(pair) and len(said) == 2 and all(int(s[0]) == p[0] for s, p in zip(said, pair)) and said[0][1] == said[1][1] and any(int(s[1]) != p[1] for s, p in zip(said, pair))
@rule('only_the_smallest_common_bottom')
def _(w):
    least = lcm(w.fractions[0][1], w.fractions[1][1]) if len(w.fractions) >= 2 else 0
    if re.match(r'\s*(?:\d+[.)] )?true or false', w.text) and len(w.fractions) == 2:   # 24 is a common denominator of 3/4 and 1/6; both can be written with 48 on the bottom
        n = re.search(r'(?<![\d/])(\d+) is a common (?:denominator|bottom)|\bboth\b[^.]*\bwith (\d+) (?:on the bottom|as)', w.text)
        return bool(n) and int(n[1] or n[2]) % least == 0 and int(n[1] or n[2]) != least and w.no and bool(re.match(r'true\b', w.answer.casefold()))
    n = re.search(r'\b(?:okay|ok|fine|allowed) to use (\d+)\b', w.text)   # she writes 6/12 + 4/12 for 1/2 + 1/3. Is it okay to use 12?
    if n and least: return int(n[1]) % least == 0 and int(n[1]) != least and w.no and bool(re.match(r'yes\b', w.answer.casefold()))
    n = re.search(r'\bcommon (?:denominator|bottom)s?\b[^:]*: ((?:\d+, )+(?:(?:or|and) )?\d+)\?', w.text)   # which of these work: 8, 16, 24? only 8
    if n and least and len(w.fractions) == 2: right = [int(x) for x in re.findall(r'\d+', w.answer)]; return len(right) > 1 and least in right and all(x % least == 0 for x in right) and w.wrote(str(least))
    pair, asked = _pair(w), re.search(r'\b(?:is|can|could)\b.*?(?<![\d/])(\d+)(?![\d/])', w.text)
    return bool(pair and asked and w.no) and 'common' in w.text and int(asked[1]) % lcm(pair[0][1], pair[1][1]) == 0 and int(asked[1]) != lcm(pair[0][1], pair[1][1])
def _swap(w, used, needed): s = w.swapped(); return bool(s) and s[0] in used and s[1] in needed
@rule('adds_in_every_story')
def _(w): return _swap(w, '+', '-×÷')
@rule('add_and_take_away_mixed_up')
def _(w): return _swap(w, '+-', '+-')
@rule('part_of_or_part_more')
def _(w):
    if _swap(w, '+-', '×') or _swap(w, '×', '+-'): return True
    said = re.fullmatch(r'(\d+/\d+) ?([+-]) ?(?:(\d+/\d+) ?[×x*] ?(\d+/\d+)|(\d+/\d+) of (\d+/\d+))', w.words)   # "9/10 - 1/3 × 9/10" where 9/10 - 1/3 is right
    if said: b = {said[3] or said[5], said[4] or said[6]} - {said[1]}; return len(b) == 1 and w.answer.replace(' ', '') == said[1] + said[2] + b.pop()
    q = re.fullmatch(r'(\d+/\d+) ?([+-]) ?(\d+/\d+)', re.split('[=≈]', w.check)[0].strip())
    if not q or len(re.findall(r'[a-z]{2,}', w.text)) < 6 or not re.search(rf'(?<![\d/]){q[3]}(?: of an?)? (?:[a-z]+ )?(?:longer|shorter|farther|further|more|less|heavier|lighter|taller|higher|meters?|miles?|cups?|liters?|pounds?|feet|foot|yards?|inch(?:es)?|hours?|gallons?|kilograms?)\b', w.text): return False
    a, b = F(q[1]), F(q[3]); return w.says(a + a * b if q[2] == '+' else a - a * b)   # 1/3 meter longer than 3/4, taken as a third of the 3/4 more: 1
@rule('tops_and_bottoms_look_fine')
def _(w): pair = _pair(w); return bool(pair) and len(w.fractions) >= 3 and w.fractions[2] == (pair[0][0] + pair[1][0], pair[0][1] + pair[1][1]) and w.yes
@rule('rounds_everything_up')
def _(w):
    pair, limit = _pair(w), re.search(r'(?:than|to) (\d+)\b(?!/)', w.text)
    parts = [Fraction(a, b) for a, b in w.fractions if (a, b) != (1, 2)]   # 1/2 is one of the numbers to round to
    if len(parts) == 2 and not w.mixed and max(parts) < 1 and re.search(r'\b(?:about|estimate|round)\b', w.text) and re.search(r'\+|\b(?:in all|altogether|total|how far|together|sum)\b', w.text) and w.right is not None and w.right <= Fraction(3, 2): return w.k == 2
    return bool(pair and limit) and Fraction(*pair[0]) + Fraction(*pair[1]) < int(limit[1]) and (w.more and not w.less or w.words.startswith(('yes', 'true')) and bool(re.search(r'\b(?:more|greater|bigger|over) than\b', w.text)) and not re.search(r'\bmore or less\b|\bless or more\b', w.text) or w.says(Fraction(int(limit[1]))))
@rule('only_the_remainder')
def _(w): q = w.two('÷'); a, b = (F(q[0]), F(q[2])) if q else (None, None); return bool(re.search(r'\br(?:emainder)?\.? ?\d', w.words)) or bool(b and a % b and a > b and w.says(Fraction(a // b)))
@rule('shares_with_other_math')
def _(w): return _swap(w, '+-×', '÷')
def _sides(w): return [Fraction(a, b) for a, b in w.fractions[:2]] if len(w.fractions) >= 2 else None
@rule('adds_the_sides')
def _(w): s = _sides(w); return bool(s) and w.says(s[0] + s[1], 2 * (s[0] + s[1]))
@rule('gives_the_uncovered_part')
def _(w): s = _sides(w); return bool(s) and s[0] * s[1] < 1 and w.says(1 - s[0] * s[1])
def _scale(w):
    """`5/4 × 20`, `20 × 5/4`, or a story whose working says so: (5/4, 20). A mixed number counts as one number."""
    q = w.two('×'); part = [x for x in (q[0], q[2]) if '/' in x] if q else []; whole = [x for x in (q[0], q[2]) if x.isdigit()] if q else []
    return (F(part[0]), int(whole[0])) if len(part) == len(whole) == 1 and F(part[0]) is not None else None
def _size(w):
    """What the child says about the product next to the number itself: 'more', 'less' or None. Reads words, signs, and true or false."""
    asked = re.search(r'\b(?:is|will|does)\b[^.?]*\b(?:greater|bigger|more|larger|less|smaller) than \d+ ?\?', w.text) and not re.search(r'\bor\b', w.text)   # Is 5/4 × 12 more than 12? No
    claim = re.search(r'\b(greater|bigger|more|larger|less|smaller)\b(?! than or)', w.text) if asked or re.search(r'\btrue\b', w.text) else None
    if claim:
        up = claim[1] in ('greater', 'bigger', 'more', 'larger')
        return None if not (w.yes or w.no) or re.search(r"\bnot\b|n't", w.text) else 'more' if up == w.yes else 'less'
    said = 'more' if w.more and not w.less else 'less' if w.less and not w.more else None
    blank, product = re.search(r'_+|[?○□]', w.text), re.search(r'[x×*] ?\d', w.text)
    turned = said and w.words.strip() in ('<', '>') and blank and product and blank.start() < product.start()   # 12 __ 7/4 × 12
    return {'more': 'less', 'less': 'more'}[said] if turned else said
@rule('times_always_makes_bigger')
def _(w): q = _scale(w); return bool(q) and q[0] <= 1 and _size(w) == 'more'
@rule('a_fraction_always_makes_smaller')
def _(w): q = _scale(w); return bool(q) and q[0] > 1 and _size(w) == 'less'
@rule('times_a_part_as_take_it_away')
def _(w):   # 4 for 16 × 3/4 can also be only one of the fourths, so there nothing is said
    q = _scale(w)
    return bool(q) and q[0] < 1 and w.right in (None, q[0] * q[1]) and w.k != q[0] * q[1] and (q[0].numerator == 1 or w.k != Fraction(q[1], q[0].denominator)) and w.says(q[1] - q[0] * q[1], q[1] - q[0])
def _part_of_mixed(w):
    plain = [Fraction(int(a), int(b)) for a, b in re.findall(r'(\d+)/(\d+)', re.sub(r'\d+ \d+/\d+', '#', w.text)) if int(b)]
    return (plain[0], w.mixed[0]) if len(plain) == 1 and len(w.mixed) == 1 else None
@rule('only_the_fraction_part')
def _(w): q = _part_of_mixed(w); return bool(q) and w.says(q[1][0] + q[0] * Fraction(q[1][1], q[1][2]))
@rule('mixed_number_as_times')
def _(w):
    pair = w.two('×')   # 2 × 1 3/4, or 2 1/2 cups for 3 batches with 3 × 2 1/2 in the answer key
    if pair and sum(x.isdigit() for x in (pair[0], pair[2])) == 1 and sum(' ' in x for x in (pair[0], pair[2])) == 1:
        times, part = (pair[0], pair[2]) if pair[0].isdigit() else (pair[2], pair[0]); whole, rest = part.split(' '); slip = int(times) * int(whole) * F(rest)
        return w.right == int(times) * F(part) and w.says(slip) and all(F(x) != slip for x in w.amounts)
    q = _part_of_mixed(w); return bool(q) and w.says(q[0] * q[1][0] * Fraction(q[1][1], q[1][2]))
@rule('part_of_the_wrong_whole')
def _(w): q = w.of(); return bool(q) and all('/' in x for x in q) and w.says(F(q[0]))
@rule('counts_every_colored_square')
def _(w): q = w.of(); return bool(q) and all('/' in x for x in q) and (w.says(F(q[0]) + F(q[1]) - F(q[0]) * F(q[1])) or (w.right is None or w.right.denominator == 1) and bool(re.search(r'how many (?:of the )?(?:\w+ )?(?:squares|boxes|parts|tiles)', w.text)) and w.says((F(q[0]) + F(q[1]) - F(q[0]) * F(q[1])) * int(q[0].split('/')[1]) * int(q[1].split('/')[1])))
def _unit(w): q = w.two('÷'); return (int(q[0].split('/')[1]), int(q[2])) if q and re.fullmatch(r'1/\d+', q[0]) and q[2].isdigit() else None
@rule('dividing_makes_bigger')
def _(w): q = _unit(w); return bool(q) and w.says(Fraction(q[1], q[0]), Fraction(q[0] * q[1]), Fraction(q[0], q[1]))
@rule('takes_it_from_the_bottom')
def _(w): q = _unit(w); return bool(q) and q[0] > q[1] and (w.says(Fraction(1, q[0] - q[1])) or bool(re.search(r'1/ ?(?:_|\?|□)', w.text)) and w.says(Fraction(q[0] - q[1])))
@rule('multiplies_to_divide')
def _(w): return _swap(w, '×', '÷')
@rule('divides_the_other_way')
def _(w):
    said, true = (re.fullmatch(rf'({_AMOUNT}) ?÷ ?({_AMOUNT})', text.casefold().strip(' .')) for text in (w.kid, w.answer))   # which expression fits: 1/2 ÷ 6 for 6 ÷ 1/2
    if said and true: return said[1] == true[2] and said[2] == true[1] and said[1] != said[2]
    return bool(w.right) and w.says(1 / w.right) and bool(re.search('[÷/]', w.check))


# ---- "which math is this?" for whole numbers
def _bare(w):
    """The same problem without the unit: '63 cm' for '27 cm' is 63 for 27."""
    said, true = (re.fullmatch(rf'({_AMOUNT}) ?([a-z]+)\.?', text.casefold()) for text in (w.kid, w.answer))
    return Work(w.raw, said[1] if said else w.kid, true[1], w.check) if true and (w.k is not None and (not said or said[2] == true[2])) else w
@rule('wrong_math_for_the_story')
def _(w):
    w = _bare(w)
    turned = w.swapped()
    if turned:
        used, needed = turned; steps = len(re.findall(r'(?<=[\d)]) ?[-+×÷*] ?(?=[\d(])', re.split('[=≈]', w.check)[0]))
        if steps < 2 and needed in '+-' and used not in '+-' or turned == ('-', '×') or turned == ('÷', '×') and w.k == 1: return False   # 20 for 5 and 4 more: no story mistake that these games are about
        return not (used == '-' and w.k in {F(x) for x in w.amounts})   # 12 and 6 more, and the child writes 6: taken away, or only copied
    said = re.search(r'\b(\d+) times as (?:many|much) as (\d+) is (\d+)\b', w.text)   # true or false: 3 times as many as 25 is 28
    if said and w.yes and re.search(r'^(?:no|false)\b', w.answer.casefold()): return int(said[1]) + int(said[2]) == int(said[3]) != int(said[1]) * int(said[2])
    # 5 + ? = 12, or a story with the working 5 + 7 = 12: the two numbers that are given, put together the other way
    for text in (w.check, re.sub(r'\?|_+', str(w.right) if w.right is not None else '#', w.text)):
        m = re.search(r'(?<![\d.])(\d+) ?([-+]) ?(\d+) ?= ?(\d+)(?![\d.])', text)
        if not m or w.right is None: continue
        a, b, c = int(m[1]), int(m[3]), int(m[4]); given = b if w.right == a else a if w.right == b else None
        if given is None or a == b or (a + b if m[2] == '+' else a - b) != c: continue
        return w.k == given + c != w.right if w.right == abs(given - c) else w.k == abs(given - c) != w.right
    return False
@rule('around_instead_of_inside')
def _(w): q = w.two('×'); return bool(q) and all(x.isdigit() for x in (q[0], q[2])) and w.says(Fraction(2 * (int(q[0]) + int(q[2]))), Fraction(int(q[0]) + int(q[2])))
@rule('forgets_to_share')
def _(w): m = re.search(r'÷ ?(\d+)\s*$', re.split('[=≈]', w.check)[0].strip()); return bool(m and w.right is not None) and w.says(w.right * int(m[1]))


def _load_more():
    for path in sorted(MORE.glob('*.py')):
        if path.stem != '__init__':
            importlib.import_module(f'backend.games.mistake_tags.{path.stem}')


_UNIT = re.compile(r'(-? ?\$? ?-?(?:\d{1,3}(?:,\d{3})+|\d+)?(?:\.\d+)?(?:(?<=\d) \d+/\d+|(?<=\d)/\d+)?)\s*([a-z°%²³. ]*)')
_WORTH = {'one': 1, 'ten': 10, 'hundred': 100, 'thousand': 1000, 'tenth': Fraction(1, 10), 'hundredth': Fraction(1, 100), 'thousandth': Fraction(1, 1000)}
_ALIKE = ({'yes', 'true', 't', 'y', 'yep', 'yeah'}, {'no', 'false', 'f', 'n', 'nope'}, {'=', 'equal', 'equals', 'equal to', 'same', 'the same', 'they are equal', 'they are the same', 'the same size', 'the same amount', 'both the same'})


def _also_right(kid, answer):
    """The right answer in other words: "= .97", "The answer is 7.", "12 cm" for 12, "8 tens" for 80, "Yes, because ..." for yes, "less than 1" for less, 3 + 2x for 2x + 3."""
    kid, answer = (re.sub(r"^(?:(?:so |i got )?(?:the )?answer(?: is|:)|it(?:'s| is) |i got |=(?=.))\s*", '', re.sub(r'\s+', ' ', side.casefold()).strip()).strip().rstrip('.!') for side in (kid, answer))
    if not kid or not answer: return False
    if kid == answer: return True
    for group in _ALIKE:
        if answer in group: return kid in group or (len(answer) > 1 and re.split(r'[\s,.!]', kid)[0] in group & {'yes', 'no', 'true', 'false'})
    if re.fullmatch(r'more|less|greater|smaller|bigger|longer|shorter|fewer|larger', answer): return bool(re.match(answer + r' than\b', kid))
    one, two = (_UNIT.fullmatch(side) for side in (kid, answer))
    if one and two:
        a, b = (_num(m[1].replace('$', '').replace(' ', '', 1) if m[1].startswith(('$', '-', ' ')) else m[1]) for m in (one, two)); u, v = (m[2].strip() for m in (one, two))
        if None not in (a, b) and (not u or not v or u == v):
            return a == b or bool(u) and a * _WORTH.get(u.rstrip('s'), 1) == b * _WORTH.get(v.rstrip('s'), 1)   # not 10 for "1 ten": how many tens may be asked
    def terms(side):   # 3 + 2x is 2x + 3, and 7 + 5 = ? is ? = 5 + 7. Not for times: 4 × 6 can be another picture than 6 × 4
        halves = [re.sub(r'\s', '', half) for half in side.split('=')]
        return None if re.search(r'[×÷*/()^,<>]|\bx\b(?= ?\d)', side) or not re.search(r'[-+=]', side) or not all(halves) else sorted(tuple(sorted(re.findall(r'[-+][^-+]+', half if half[0] in '+-' else '+' + half))) for half in halves)
    return terms(kid) is not None and terms(kid) == terms(answer)


def _right(kid, answer):
    return _is_right(kid, answer) or _also_right(*(str(side or '').replace('−', '-').replace('–', '-').replace('’', "'") for side in (kid, answer)))


def _is_right(kid, answer):
    kid, answer = (re.sub(r'[⁰¹²³⁴⁵⁶⁷⁸⁹]+', lambda m: '^' + m[0].translate(str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹', '0123456789')), str(side or '')).translate(str.maketrans('−–÷*', '--/×')).strip() for side in (kid, answer))
    if not answer or not re.search(r'\w', kid + answer):
        return bool(answer) and kid == answer
    kid, answer = (re.sub(r'^[a-z]\s*=\s*(?=[-\d.])', '', side) for side in (kid, answer))   # "x = 5" is 5
    turned = [re.findall(r'[-+<>×/]', side) for side in (kid, answer)]
    plain = [re.sub(r'[^\w]', '', side) for side in (kid, answer)]
    if plain[0] == plain[1] and all(turned) and turned[0] != turned[1] and check_fact(f'{kid} = {answer}') is not True:   # 0.4 > 0.478 is not 0.4 < 0.478, -6x - 8 is not -6x + 8, 45 + 27 = ? is not 45 - ? = 27
        return False
    below = [bool(re.match(r'(?:[a-z]\s*=\s*)?\(?-\s?\$?\d', side)) for side in (kid, answer)]
    if plain[0] == plain[1] and below[0] != below[1] and re.search(r'\d', plain[0]):   # 24 m is not -24 m
        return False
    inside = [bool(re.search(r'\([^()]*[-+×/][^()]*\)', side)) for side in (kid, answer)]
    if plain[0] == plain[1] and any(inside) and re.sub(r'\s', '', kid) != re.sub(r'\s', '', answer) and check_fact(f'{kid} = {answer}') is not True:   # 2 × 8 + 7 is not 2 × (8 + 7)
        return False
    if '=' in kid and '=' in answer and plain[0] == plain[1] and [re.sub(r'[^\w]', '', x) for x in kid.split('=')] != [re.sub(r'[^\w]', '', x) for x in answer.split('=')]:   # 63 × 9 = 7 is not 63 = 9 × 7
        return False
    if kid.count('√') != answer.count('√') and plain[0] == plain[1]:   # 13 is not √13
        return False
    return _num(kid) == _num(answer) if None not in (_num(kid), _num(answer)) else intake.same(kid, answer)


def _fits(name, work):
    """One rule on one problem. What a page says can be anything, and a rule that stumbles over it names nothing: a label is never worth a page that does not open."""
    try:
        return bool(RULES[name](work))
    except (ArithmeticError, AttributeError, LookupError, TypeError, ValueError):
        return False


def spot(skill, problem, kid, answer='', check=''):
    """The mistake of this skill that gives exactly what the child wrote: [its id], or [] when none does or two would."""
    if not str(kid or '').strip() or re.search(r'/ ?0+(?![\d.])', f'{kid} {answer}') or _right(kid, answer):   # over 0 is no number, and intake.num stops at "3 4/0"
        return []
    work = Work(problem, kid, answer, check)
    found = [tag['id'] for tag in tags().get(skill, []) if tag['id'] in RULES and _fits(tag['id'], work)]
    return found if len(found) == 1 else []


def _tries(problem, answer, check):
    """Answers a child could give to this problem, right or not: its numbers put together in the usual ways, and the usual words."""
    text = re.sub(r'(?<=\d),(?=\d{3})', '', f'{problem} {check} {answer}')
    given = list(dict.fromkeys(value for value in map(_num, re.findall(_AMOUNT, text)) if value is not None))[:7]
    made = set(given) | {Fraction(n) for n in range(31)}
    for at, a in enumerate(given):
        made |= {a + 1, a - 1, a + 10, a - 10, 2 * a, a / 2, a * 10, a / 10, a * 100, a / 100, Fraction(a.numerator), Fraction(a.denominator)} | ({1 / a} if a else set())
        for b in given[at:]:
            made |= {a + b, a - b, b - a, a * b, 2 * (a + b)} | ({a / b} if b else set()) | ({b / a} if a else set())
    return [*map(str, sorted(made)), 'yes', 'no', 'true', 'false', '<', '>', '=', 'more', 'less', 'same', *re.findall(r'\d+/\d+|\d*\.\d+', text), *re.findall(r'\b[A-Z][a-z]+\b', str(problem))[:6]]


def _could_show(name, problem, answer, check):
    """Would this mistake have led to another answer that we know, on this problem?"""
    return any(not _right(said, answer) and _fits(name, Work(problem, said, answer, check)) for said in _tries(problem, answer, check))


def together(skill, missed):
    """The mistakes behind all the missed problems of one page, [(problem, kid, answer, check), ...], most often first.

    One answer can look like a mistake by luck, and the more a child misses the more often that happens. So a mistake that
    is seen only once has to stand against the rest of the page: every other miss where it would have led to an answer we
    know, and the child wrote something else, speaks against it. Seen twice, or with no more against it than for it, it counts."""
    seen = [spot(skill, *row) for row in missed]
    count = Counter(name for names in seen for name in names)
    against = lambda name: sum(name not in names and _could_show(name, row[0], *row[2:]) for names, row in zip(seen, missed))
    return [name for name, times in count.most_common() if times > 1 or len(missed) < 3 or against(name) <= times for _ in range(times)]


@lru_cache(maxsize=1)
def games():
    """{(skill, mistake): slug} for every finished game that is about one mistake."""
    from backend.games import prompts
    known = {(skill, tag['id']): tag['game'] for skill, items in tags().items() for tag in items if tag.get('game')}
    known.update({(item['subskillId'], item['mistake']): item['slug'] for item in prompts.load_worlds() if item.get('mistake')})
    return known


def misses(conn, kid_id, skill, upload_id=None, uploads=3):
    """The mistakes seen in this child's own work on a skill, most often first. One upload, or the latest few."""
    from backend.lessons import findings
    from backend.lessons.service import need_for_upload
    if upload_id:
        ids = [upload_id]
    else:
        ids = [row['id'] for row in conn.execute("SELECT id FROM homework_uploads WHERE kid_id=? AND state='completed' ORDER BY created_at DESC LIMIT 12", (kid_id,)).fetchall()]
    seen, used = [], 0
    for each in ids:
        page = findings.page_findings(conn, kid_id, each)
        if not page:
            continue
        need = need_for_upload(conn, each)
        about = need['problemId'] if need and need['skillId'] == skill else None
        items = [item for item in page['items'] if item['ask'] and (item['subskill_id'] == skill or item['ref'] == about)]
        keys = [page['keys'].get(item['ref']) or {} for item in items]
        seen += together(skill, [(item['problem'], item['kid_answer'], str(key.get('answer') or ''), str(key.get('check') or '')) for item, key in zip(items, keys)])
        used += bool(items)
        if used >= uploads:
            break
    return [name for name, _ in Counter(seen).most_common()]


def prefer(rows, skill, mistakes):
    """Games for one skill in the order to offer them: the ones about the child's own mistake first, the rest as they were."""
    from backend.games import prompts
    titles = {item['slug']: item['title'] for item in prompts.load_worlds()}
    first = [titles.get(games().get((skill, name))) for name in mistakes]
    place = {title: index for index, title in reversed(list(enumerate(first))) if title}
    return sorted(rows, key=lambda row: place.get(row['title'], len(first)))


def world(skill, mistakes):
    """The world where the child's mistake is played out, for the writer of a new game: {'shell', 'example', 'mistake'} or None."""
    from backend.games import prompts
    by_slug = {item['slug']: item for item in prompts.load_worlds()}
    for name in mistakes:
        item = by_slug.get(games().get((skill, name)))
        if item:
            return {'shell': item.get('shell'), 'example': item['slug'], 'mistake': next(tag['about'] for tag in tags()[skill] if tag['id'] == name)}
    return None


_load_more()
