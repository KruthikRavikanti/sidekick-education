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
_NO = re.compile(r"^(no|nope|not|false)\b|\bnot (?:possible|allowed)\b|\b(?:can't|cannot|can not)\b", re.I)
_YES = re.compile(r'^(yes|yep|true)\b|\b(?:the )?same\b|\bequal\b', re.I)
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
        found = re.findall(_AMOUNT, self.kid)
        below = len(found) == 1 and re.search(r'(?:^|[=\s])- ?' + re.escape(found[0]), self.kid)   # "x = -3" is -3
        self.k = _num(self.kid) if _num(self.kid) is not None else _num(('-' if below else '') + found[0]) if len(found) == 1 else None
        self.right = _num(self.answer)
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
        parts, colored = re.search(r'\b(\d+) (?:equal |same.size )?(?:parts|pieces|slices|rooms|squares)', self.text), re.search(r'\b(\d+)(?: parts?| pieces?| of them)? (?:is|are|was|were) (?:shaded|colou?red|lit|painted|eaten)', self.text)
        return (int(colored[1]), int(parts[1])) if parts and colored else None

    def swapped(self):
        """The operation the child used and the one the problem needs, when code can see it: ('-', '/') or None."""
        named = {'added': '+', 'subtracted': '-', 'multiplied': '×', 'divided': '÷', 'adding': '+', 'subtracting': '-', 'multiplying': '×', 'dividing': '÷'}
        for name, words in (intake.check_slips(self.check, self.kid, self.answer) if self.check else []) or intake.slips(self.raw, self.kid):
            match = re.match(r'(added|subtracted|multiplied|divided)\b.*?\b(?:instead of|where the problem needs) (adding|subtracting|multiplying|dividing)', words)
            if match and name.endswith('_instead'):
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
@rule('parts_need_not_be_equal')
def _(w): return bool(re.search(r'\b(?:not|un)[- ]?(?:all )?(?:equal|the same size)|uneven', w.text)) and (w.yes or (w.k is not None and not w.no))
@rule('wrong_number_of_pieces')
def _(w):
    match = re.search(r'\b(\d+) equal (?:parts|pieces)', w.text)
    return bool(match) and w.k is not None and w.k != Fraction(1, int(match[1])) and (w.k.numerator == 1 or w.k == int(match[1])) and w.right == Fraction(1, int(match[1]))
@rule('top_and_bottom_swapped')
def _(w):
    if not w.fractions: return False
    a, b = w.fractions[-1]
    copies = re.search(r'\b(\d+) (?:copies|pieces) of 1/(\d+)', w.text)
    return w.says(Fraction(int(copies[2]), int(copies[1])) if copies else b if re.search('how many', w.text) or '?' in w.text else Fraction(b, a) if a else None)
@rule('three_and_four')
def _(w):
    seen = w.shaded()
    return bool(seen and seen[1] > seen[0] and w.says(Fraction(seen[0], seen[1] - seen[0]))) or bool(w.fractions and re.search(rf'\b{w.fractions[-1][0]} and {w.fractions[-1][1]}\b', w.words))
@rule('colored_parts_counted_twice')
def _(w): seen = w.shaded(); return bool(seen) and w.says(Fraction(seen[0], seen[0] + seen[1]))
@rule('same_fraction_same_amount')
def _(w): return bool(re.search(r'\b(?:small|large|big|bigger|giant|tiny)\b|\b(?:mile|yard|meter)s?\b.*\b(?:foot|feet|inch|inches|cm|centimeters?)\b', w.text)) and not re.search(r"what(?: is|'s) left|the rest|\bcan \d", w.text) and w.yes
@rule('counts_marks')
def _(w): match = re.search(r'\b(\d+) equal (?:parts|spaces)', w.text); return bool(match) and w.says(Fraction(1, int(match[1]) + 1), Fraction(1, int(match[1]) - 1) if int(match[1]) > 1 else None)
@rule('counts_zero_as_one')
def _(w): return bool(w.fractions) and w.fractions[-1][0] > 0 and w.says(Fraction(w.fractions[-1][0] - 1, w.fractions[-1][1]))
@rule('cuts_by_the_top_number')
def _(w): return bool(w.fractions and re.search(r'how many (?:equal )?(?:parts|spaces|pieces)', w.text)) and w.says(Fraction(w.fractions[-1][0])) and w.right == w.fractions[-1][1]
@rule('fractions_stop_at_one')
def _(w): return any(a > b for a, b in w.fractions) and (bool(re.search(r'less than 1|before 1|below 1|between 0 and 1', w.words)) or bool(re.search(r"not (?:possible|a number)|can't|cannot", w.words)))
@rule('whole_line_is_one')
def _(w):
    match = re.search(r'from 0 to (\d+)', w.text)
    if not match or int(match[1]) < 2: return False
    size, aim = int(match[1]), [Fraction(a, b) for a, b in w.fractions] or ([w.right] if w.right else [])
    return bool(aim) and w.says(aim[-1] * size, w.right / size if w.right else None)


# ---- equal fractions and comparing
def _pair(w):
    return w.fractions[:2] if len(w.fractions) >= 2 else None
@rule('bigger_numbers_are_more')
def _(w):
    pair = _pair(w)
    if not pair or Fraction(*pair[0]) != Fraction(*pair[1]): return False
    big = max(pair, key=lambda f: f[1]); return w.no or w.wrote(f'{big[0]}/{big[1]}')
@rule('look_alike_is_equal')
def _(w): pair = _pair(w); return bool(pair) and pair[0][0] == pair[1][0] and pair[0][1] != pair[1][1] and w.yes
@rule('whole_as_its_top')
def _(w): return any(a == b and w.says(Fraction(a)) for a, b in w.fractions) or (any(a == b for a, b in w.fractions) and w.no)
@rule('three_as_three_thirds')
def _(w): match = re.search(r'\bwrite (\d+) as a fraction', w.text); return bool(match) and int(match[1]) > 1 and w.wrote(f'{match[1]}/{match[1]}', f'1/{match[1]}')
def _picked(w):
    pair = _pair(w)
    if not pair or Fraction(*pair[0]) == Fraction(*pair[1]): return None
    low, high = sorted(pair, key=lambda f: Fraction(*f)); asked_small = bool(re.search(r'smaller|less|least', w.text))
    right, other = (low, high) if asked_small else (high, low)
    return (right, other) if w.wrote(f'{other[0]}/{other[1]}') else None
@rule('bigger_bottom_is_bigger')
def _(w): p = _picked(w); return bool(p) and p[0][0] == p[1][0]
@rule('smaller_top_is_bigger')
def _(w): p = _picked(w); return bool(p) and p[0][1] == p[1][1]
def _blank(w):
    """2/3 = ?/12 gives (2, 3, None, 12); 3/4 = 9/? gives (3, 4, 9, None)."""
    m = re.search(r'(\d+)/(\d+) ?= ?(?:[?_]+/(\d+)|(\d+)/[?_]+)', w.text.replace(' / ', '/'))
    return (int(m[1]), int(m[2]), int(m[4]) if m[4] else None, int(m[3]) if m[3] else None) if m else None
@rule('adds_the_same_number')
def _(w): q = _blank(w); return bool(q) and w.says(Fraction(q[0] + q[3] - q[1]) if q[3] else Fraction(q[1] + q[2] - q[0]))
@rule('only_doubles')
def _(w): q = _blank(w); return bool(q) and (w.says(Fraction(2 * q[0]) if q[3] else Fraction(2 * q[1])) or w.no)
@rule('more_pieces_is_more')
def _(w):
    pair = _pair(w)
    if not pair or Fraction(*pair[0]) != Fraction(*pair[1]): return False
    many = max(pair, key=lambda f: f[1]); return w.wrote(f'{many[0]}/{many[1]}') or bool(re.search(rf'{many[0]}/{many[1]} (?:is )?(?:more|bigger|greater)', w.words)) or bool(re.search('more pieces', w.words) and not w.less)
@rule('smaller_pieces_is_less')
def _(w):
    pair = _pair(w)
    if not pair or Fraction(*pair[0]) != Fraction(*pair[1]): return False
    many, few = max(pair, key=lambda f: f[1]), min(pair, key=lambda f: f[1])
    return w.wrote(f'{few[0]}/{few[1]}') or bool(re.search(rf'{many[0]}/{many[1]} (?:is )?(?:less|smaller)', w.words)) or bool(re.search('smaller pieces|pieces are smaller', w.words))
@rule('compares_only_tops')
def _(w):
    pair = _pair(w)
    if not pair or Fraction(*pair[0]) == Fraction(*pair[1]) or pair[0][1] == pair[1][1]: return False
    return bool(_picked(w)) or w.yes
@rule('cannot_change_the_bottom')
def _(w): pair = _pair(w); return bool(pair) and pair[0][1] != pair[1][1] and w.no
def _half(w):
    pair = [f for f in w.fractions if f != (1, 2)]
    return pair[0] if len(pair) == 1 and re.search(r'1/2|one half|half', w.text) and Fraction(*pair[0]) != Fraction(1, 2) else None
@rule('half_is_always_five')
def _(w):
    f = _half(w)
    if not f or f[1] == 10: return False
    over, fives = Fraction(*f) > Fraction(1, 2), (f[0] > 5) - (f[0] < 5)
    said = 1 if w.more else -1 if w.less else 0 if w.yes or 'half' in w.words else None
    return said is not None and said == fives and said != (1 if over else -1)
@rule('no_feel_for_half')
def _(w):
    f = _half(w)
    if f: over = Fraction(*f) > Fraction(1, 2); return ((w.less and over) or (w.more and not over)) and not RULES['half_is_always_five'](w)
    return bool(_picked(w))
@rule('whole_shrank')
def _(w):
    if not re.search(r"of what(?: is|'s| was) left|of the rest", w.text) or len(w.fractions) < 2: return False
    a, b = Fraction(*w.fractions[0]), Fraction(*w.fractions[1]); return w.says(1 - a - b, a + b) or bool(re.search(r'\b(nothing|none|all of it|all gone)\b', w.words)) or (w.yes and 'same' in w.text)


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
def _(w): q = w.two('×'); return bool(q) and any(re.fullmatch(r'\d+/\d+', x) for x in (q[0], q[2])) and any(x.isdigit() for x in (q[0], q[2])) and w.says(F(q[0]) + F(q[2]))
@rule('a_whole_for_everyone')
def _(w): q = w.two('×'); return bool(q) and w.says(next((F(x) for x in (q[0], q[2]) if x.isdigit()), None))
def _tenths(w): m = re.search(r'(\d+)/10 ?= ?[?_]+/100', w.text); return int(m[1]) if m else None
@rule('tenths_as_hundredths')
def _(w): return _tenths(w) is not None and w.says(Fraction(_tenths(w)))
@rule('thirty_is_more_than_three')
def _(w): pair = _pair(w); return bool(pair) and {pair[0][1], pair[1][1]} == {10, 100} and Fraction(*pair[0]) == Fraction(*pair[1]) and (w.no or any(b == 100 and w.wrote(f'{a}/{b}') for a, b in pair))
@rule('hundredths_as_tenths')
def _(w): f = w.fractions[-1] if w.fractions else None; return bool(f) and f[1] == 100 and f[0] < 10 and w.says(Fraction(f[0], 10))
@rule('top_and_bottom_as_digits')
def _(w): f = w.fractions[-1] if w.fractions else None; return bool(f) and f[1] in (10, 100) and w.wrote(f'{f[0]}.{f[1]}', f'0.{f[0]}{f[1]}', f'.{f[0]}{f[1]}')
def _decimal(w): found = re.findall(r'\d*\.\d+', w.text); return found[0] if found else None
@rule('mixes_tenths_and_hundredths')
def _(w): d = _decimal(w); return bool(d) and w.says(F(d) * 10, F(d) / 10) and not RULES['point_five_after_five'](w)
@rule('point_five_after_five')
def _(w): d = _decimal(w); n = int(d.split('.')[1]) if d and d.startswith(('0.', '.')) else None; return n is not None and bool(re.search(rf'between {n} and {n + 1}\b|(?:after|past|near) {n}\b', w.words) or w.wrote(n))
def _named(w, name): return any(slip == name for slip, _ in intake.slips(w.raw, w.kid))
@rule('longer_is_bigger')
def _(w): return _named(w, 'longer_is_bigger')
@rule('shorter_is_bigger')
def _(w): return _named(w, 'shorter_is_bigger')
def _signs(w):
    found = re.findall(r'\d*\.\d+', w.text); return found[:2] if len(found) == 2 else None
@rule('end_zero_makes_more')
def _(w): q = _signs(w); return bool(q) and F(q[0]) == F(q[1]) and q[0] != q[1] and (w.more or w.less or w.no or w.wrote(max(q, key=len)))
@rule('zeros_never_matter')
def _(w): q = _signs(w); return bool(q) and F(q[0]) != F(q[1]) and q[0].replace('0', '') == q[1].replace('0', '') and (w.words.strip() in ('=', 'equal') or w.yes)


# ---- grade 5
@rule('changes_only_the_bottom')
def _(w):
    pair, said = _pair(w), re.findall(r'(\d+)/(\d+)', w.kid)
    return bool(pair) and len(said) == 2 and all(int(s[0]) == p[0] for s, p in zip(said, pair)) and said[0][1] == said[1][1] and any(int(s[1]) != p[1] for s, p in zip(said, pair))
@rule('only_the_smallest_common_bottom')
def _(w):
    pair, asked = _pair(w), re.search(r'\b(?:is|can|could)\b.*?(?<![\d/])(\d+)(?![\d/])', w.text)
    return bool(pair and asked and w.no) and 'common' in w.text and int(asked[1]) % lcm(pair[0][1], pair[1][1]) == 0 and int(asked[1]) != lcm(pair[0][1], pair[1][1])
def _swap(w, used, needed): s = w.swapped(); return bool(s) and s[0] in used and s[1] in needed
@rule('adds_in_every_story')
def _(w): return _swap(w, '+', '-×÷')
@rule('add_and_take_away_mixed_up')
def _(w): return _swap(w, '+-', '+-')
@rule('part_of_or_part_more')
def _(w): return _swap(w, '+-', '×') or _swap(w, '×', '+-')
@rule('tops_and_bottoms_look_fine')
def _(w): pair = _pair(w); return bool(pair) and len(w.fractions) >= 3 and w.fractions[2] == (pair[0][0] + pair[1][0], pair[0][1] + pair[1][1]) and w.yes
@rule('rounds_everything_up')
def _(w):
    pair, limit = _pair(w), re.search(r'(?:than|to) (\d+)\b(?!/)', w.text)
    return bool(pair and limit) and Fraction(*pair[0]) + Fraction(*pair[1]) < int(limit[1]) and (w.more or w.yes or w.says(Fraction(int(limit[1]))))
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
    m = re.search(r'(\d+)/(\d+) ?[x×*] ?(\d+)\b(?!/)', w.text); return (Fraction(int(m[1]), int(m[2])), int(m[3])) if m else None
@rule('times_always_makes_bigger')
def _(w): q = _scale(w); return bool(q) and q[0] <= 1 and w.more
@rule('a_fraction_always_makes_smaller')
def _(w): q = _scale(w); return bool(q) and q[0] > 1 and w.less
@rule('times_a_part_as_take_it_away')
def _(w): q = _scale(w); return bool(q) and q[0] < 1 and w.k != q[0] * q[1] and w.says(q[1] - q[0] * q[1], q[1] - q[0])
def _part_of_mixed(w):
    plain = [Fraction(int(a), int(b)) for a, b in re.findall(r'(\d+)/(\d+)', re.sub(r'\d+ \d+/\d+', '#', w.text)) if int(b)]
    return (plain[0], w.mixed[0]) if len(plain) == 1 and len(w.mixed) == 1 else None
@rule('only_the_fraction_part')
def _(w): q = _part_of_mixed(w); return bool(q) and w.says(q[1][0] + q[0] * Fraction(q[1][1], q[1][2]))
@rule('mixed_number_as_times')
def _(w): q = _part_of_mixed(w); return bool(q) and w.says(q[0] * q[1][0] * Fraction(q[1][1], q[1][2]))
@rule('part_of_the_wrong_whole')
def _(w): q = w.of(); return bool(q) and all('/' in x for x in q) and w.says(F(q[0]))
@rule('counts_every_colored_square')
def _(w): q = w.of(); return bool(q) and all('/' in x for x in q) and w.says(F(q[0]) + F(q[1]) - F(q[0]) * F(q[1]))
def _unit(w): q = w.two('÷'); return (int(q[0].split('/')[1]), int(q[2])) if q and re.fullmatch(r'1/\d+', q[0]) and q[2].isdigit() else None
@rule('dividing_makes_bigger')
def _(w): q = _unit(w); return bool(q) and w.says(Fraction(q[1], q[0]), Fraction(q[0] * q[1]), Fraction(q[0], q[1]))
@rule('takes_it_from_the_bottom')
def _(w): q = _unit(w); return bool(q) and q[0] > q[1] and w.says(Fraction(1, q[0] - q[1]))
@rule('multiplies_to_divide')
def _(w): return _swap(w, '×', '÷')
@rule('divides_the_other_way')
def _(w): return bool(w.right) and w.says(1 / w.right) and bool(re.search('[÷/]', w.check))


# ---- "which math is this?" for whole numbers
@rule('wrong_math_for_the_story')
def _(w): return w.swapped() is not None
@rule('around_instead_of_inside')
def _(w): q = w.two('×'); return bool(q) and all(x.isdigit() for x in (q[0], q[2])) and w.says(Fraction(2 * (int(q[0]) + int(q[2]))), Fraction(int(q[0]) + int(q[2])))
@rule('forgets_to_share')
def _(w): m = re.search(r'÷ ?(\d+)\s*$', re.split('[=≈]', w.check)[0].strip()); return bool(m and w.right is not None) and w.says(w.right * int(m[1]))


def _load_more():
    for path in sorted(MORE.glob('*.py')):
        if path.stem != '__init__':
            importlib.import_module(f'backend.games.mistake_tags.{path.stem}')


def _right(kid, answer):
    kid, answer = (re.sub(r'[⁰¹²³⁴⁵⁶⁷⁸⁹]+', lambda m: '^' + m[0].translate(str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹', '0123456789')), str(side or '')).translate(str.maketrans('−–÷*', '--/×')).strip() for side in (kid, answer))
    if not answer or not re.search(r'\w', kid + answer):
        return bool(answer) and kid == answer
    kid, answer = (re.sub(r'^[a-z]\s*=\s*(?=[-\d.])', '', side) for side in (kid, answer))   # "x = 5" is 5
    turned = [re.findall(r'[-+<>×/]', side) for side in (kid, answer)]
    plain = [re.sub(r'[^\w]', '', side) for side in (kid, answer)]
    if plain[0] == plain[1] and all(turned) and turned[0] != turned[1] and check_fact(f'{kid} = {answer}') is not True:   # 0.4 > 0.478 is not 0.4 < 0.478, -6x - 8 is not -6x + 8, 45 + 27 = ? is not 45 - ? = 27
        return False
    inside = [bool(re.search(r'\([^()]*[-+×/][^()]*\)', side)) for side in (kid, answer)]
    if plain[0] == plain[1] and any(inside) and re.sub(r'\s', '', kid) != re.sub(r'\s', '', answer) and check_fact(f'{kid} = {answer}') is not True:   # 2 × 8 + 7 is not 2 × (8 + 7)
        return False
    if '=' in kid and '=' in answer and plain[0] == plain[1] and [re.sub(r'[^\w]', '', x) for x in kid.split('=')] != [re.sub(r'[^\w]', '', x) for x in answer.split('=')]:   # 63 × 9 = 7 is not 63 = 9 × 7
        return False
    if kid.count('√') != answer.count('√') and plain[0] == plain[1]:   # 13 is not √13
        return False
    return _num(kid) == _num(answer) if None not in (_num(kid), _num(answer)) else intake.same(kid, answer)


def spot(skill, problem, kid, answer='', check=''):
    """The mistake of this skill that gives exactly what the child wrote: [its id], or [] when none does or two would."""
    if not str(kid or '').strip() or _right(kid, answer):
        return []
    work = Work(problem, kid, answer, check)
    found = [tag['id'] for tag in tags().get(skill, []) if tag['id'] in RULES and RULES[tag['id']](work)]
    return found if len(found) == 1 else []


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
        for item in items:
            key = page['keys'].get(item['ref']) or {}
            seen += spot(skill, item['problem'], item['kid_answer'], str(key.get('answer') or ''), str(key.get('check') or ''))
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
