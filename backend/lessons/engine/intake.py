"""Intake: what was read from an upload -> a checked target and a brief for the lesson writer.

The reader only reports what is on the page. This file does the parts that must not be left to a model: it
re-works every answer key with exact arithmetic, re-marks each answer, tests the kid's answer against known
slips, looks the skill up in Sidekick's own skill map, and picks what to teach.

    brief(findings) -> {'target': brief or None, 'notes': [...], 'kit_md': the kit slice for the writer}

findings: {'kid': {'name', 'grade'}, 'page': {...}, 'items': [{'n', 'problem', 'kid_answer', 'answer', 'check',
'subskill_id', 'marked', 'hold', ...}]}. 'check' is the answer key written as plain arithmetic ("8 ÷ 5 + 1 1/4 = 2 17/20").
"""
import json, re
from fractions import Fraction

from .kit import catalog, coverage
from .kit.catalog import PIECES
from .checks import check_fact, round_half_up

def bare(text):
    """The same words with the commas inside big numbers taken out: 5,003 and 5003 are one number. "(3, 4)" keeps its comma."""
    return re.sub(r'(?<=\d),(?=\d{3}(?!\d))', '', str(text))

def num(x):
    """A number from text ('28', '1/4', '0.5', '3 1/2'), or None."""
    s = str(x).strip().replace('−', '-').replace(',', '')
    try:
        m = re.fullmatch(r'(-?)(\d+)\s+(\d+)/(\d+)', s)
        if m: return (-1 if m[1] else 1) * (Fraction(int(m[2])) + Fraction(int(m[3]), int(m[4])))   # the minus belongs to the whole of -1 1/2
        return Fraction(s)
    except (ValueError, ZeroDivisionError): return None

_ALIKE = str.maketrans({'−': '-', '–': '-', '×': 'x', '*': 'x', '·': 'x', '÷': '/'})
_RAISED = str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹', '0123456789')

def plain(text):
    """An answer without what makes no difference: spaces, capitals, commas, $, a period at the end, the dot or bracket after a
    choice's letter, a hyphen between words. What makes a different answer stays: signs, brackets, decimal points, raised numbers."""
    s = re.sub('([⁰¹²³⁴⁵⁶⁷⁸⁹]+)', lambda m: '^' + m[1].translate(_RAISED), str(text)).strip().lower().translate(_ALIKE)
    s = s.replace('<=', '≤').replace('>=', '≥').replace('!=', '≠')
    s = re.sub(r'^\(?([a-z])[.)]+(?=\s|$)', r'\1', s)                       # "(b)", "b)" and "B." are the choice b
    s = re.sub(r'(?<=[a-z]{2})-(?=[a-z]{2})', '', s)                        # twenty-one
    s = re.sub(r'\.(?=\s|$)|(?<=[a-z])\.', '', s)                           # a full stop, not a decimal point
    s = re.sub(r'[^a-z0-9/<>=≤≥≠+\-().:^%]', '', s)
    s = re.sub(r'(?<!\d):|:(?!\d)', '', s)                                  # 3:00 and 3:4 keep theirs
    return s[1:] if s[:1] == '=' and len(s) > 1 else s                      # "= 12" is 12

def same(a, b):
    """Whether two answers are the same one. Numbers are compared as numbers. Anything else has to say the same, signs included:
    "<" is not ">", and -6x + 8 is not -6x - 8."""
    x, y = num(a), num(b)
    if x is not None and y is not None: return x == y
    return plain(a) == plain(b)

def digits(n, width): return [int(c) for c in str(n).rjust(width, '0')]

def _f(x): return Fraction(str(x))
def _first(out, k, right, cands):
    """Add the first slip whose answer is exactly what the kid wrote (and is not the right answer)."""
    for v, name, words in cands:
        if v is not None and k == v and v != right: out.append((name, words)); return True
    return False
OPS = {'+': lambda a, b: a + b, '-': lambda a, b: a - b, 'x': lambda a, b: a * b, '/': lambda a, b: a / b if b else None}

_ROUND_UNITS = {'ten': 10, '10': 10, 'hundred': 100, '100': 100, 'thousand': 1000, '1000': 1000, 'whole number': 1, 'whole': 1, 'tenth': Fraction(1, 10), 'hundredth': Fraction(1, 100)}

def rounding_answer(problem):
    """The right answer to "Round 347 to the nearest hundred", worked out from the problem itself, or None when the
    problem is not exactly that. Rounding cannot be written as plain arithmetic, so this is how code checks it."""
    low = re.sub(r'^\s*\d+[.)]\s+', '', str(problem).lower().replace(',', '')).strip()
    m = re.fullmatch(r'round\s+(\d+(?:\.\d+)?)\s+to the nearest\s+(ten|hundred|thousand|whole number|whole|tenth|hundredth|1000|100|10)\s*[.=?]?\s*', low)
    if not m: return None
    n, u = _f(m[1]), _ROUND_UNITS[m[2]]
    lo = (n // u) * u; right = lo + u if n - lo >= Fraction(u) / 2 else lo
    return str(right.numerator) if right.denominator == 1 else str(float(right))

def with_directions(problem, directions):
    """A bare "467" under "Round to the nearest ten." as the whole question, "Round 467 to the nearest ten". Anything else comes back as it was,
    also when the page asks for two kinds of rounding and code cannot tell which one this is."""
    number = re.fullmatch(r'\s*(?:\(?\w{1,2}[.)]\s+)?(\d[\d,]*(?:\.\d+)?)\s*(?:[=≈→]?\s*[_?□.\s]*)?', str(problem))
    asked = {found.lower() for text in directions for found in re.findall(r'round\b[^.?!]*?\bto the nearest\s+(ten|hundred|thousand|whole number|tenth|hundredth)\b', str(text), re.I)}
    return f'Round {number[1]} to the nearest {asked.pop()}' if number and len(asked) == 1 else problem

def more_slips(problem, kid):
    """Slips beyond whole-number sums: rounding, order of operations, decimals, fractions, negatives, powers,
    percents, one-step equations, the mean and its cousins. Same rule as before: a slip counts only when it
    lands exactly on what the kid wrote. Returns None when none of these kinds of problem is recognised."""
    out, k = [], num(kid)
    raw = re.sub(r'^\s*\d+[.)]\s+', '', problem.lower().replace('−', '-').replace(',', ''))
    low = raw.replace('×', 'x').replace('*', 'x').replace('÷', '/')
    N = r'(\d+(?:\.\d+)?)'
    if k is None: return None
    # rounding
    m = re.search(r'round\s+' + N + r'\s+to the nearest\s+(ten|hundred|thousand|whole number|whole|tenth|hundredth|1000|100|10)\b', low)
    if m:
        n = _f(m[1]); unit = {'ten': 10, '10': 10, 'hundred': 100, '100': 100, 'thousand': 1000, '1000': 1000, 'whole number': 1, 'whole': 1, 'tenth': Fraction(1, 10), 'hundredth': Fraction(1, 100)}[m[2]]
        def rnd(u): lo = (n // u) * u; return lo, lo + u, (lo + u if n - lo >= Fraction(u) / 2 else lo)
        lo, hi, right = rnd(unit)
        if not _first(out, k, right, [(lo, 'rounded_down', 'kept the front digits and dropped the rest, without checking which round number is closer'), (hi, 'rounded_up', 'went up to the next round number even though the lower one is closer')]):
            for u2, name in ((10, 'ten'), (100, 'hundred'), (1000, 'thousand'), (1, 'whole number')):
                if u2 != unit and k == rnd(u2)[2] and k != right: out.append(('rounded_to_another_place', f'rounded to the nearest {name} instead')); break
        return out
    # mean, median, mode, range
    m = re.search(r'\b(mean|average|median|mode|range)\b', low)
    if m:
        vals = [_f(x) for x in re.findall(r'-?\d+(?:\.\d+)?', low[m.end():])]
        if len(vals) >= 3:
            srt, n = sorted(vals), len(vals); med = srt[n // 2] if n % 2 else (srt[n // 2 - 1] + srt[n // 2]) / 2; mean = sum(vals) / n; rng = srt[-1] - srt[0]
            cnt = {v: vals.count(v) for v in vals}; top = max(cnt.values()); modes = [v for v in cnt if cnt[v] == top] if top > 1 else []
            want = 'mean' if m[1] in ('mean', 'average') else m[1]
            if want == 'mean': _first(out, k, mean, [(med, 'median_for_mean', 'gave the middle number (the median) instead of the mean'), (sum(vals), 'did_not_share_out', 'added the numbers up but did not share the total out'), (rng, 'range_for_mean', 'gave the gap between the biggest and smallest (the range) instead of the mean')] + [(v, 'mode_for_mean', 'gave the number that comes up most (the mode) instead of the mean') for v in modes])
            if want == 'median': _first(out, k, med, [(vals[n // 2] if n % 2 else None, 'did_not_sort', 'took the middle number without putting the numbers in order first'), (mean, 'mean_for_median', 'worked out the mean instead of finding the middle number')])
            if want == 'range': _first(out, k, rng, [(srt[-1], 'biggest_for_range', 'gave the biggest number instead of the gap between biggest and smallest'), (srt[-1] + srt[0], 'added_for_range', 'added the biggest and smallest instead of subtracting')])
            if want == 'mode' and len(modes) == 1: _first(out, k, modes[0], [(med, 'median_for_mode', 'gave the middle number instead of the one that comes up most'), (mean, 'mean_for_mode', 'worked out the mean instead of finding the one that comes up most')])
        return out
    # percent of an amount
    m = re.search(N + r'\s*%\s*of\s*' + N, low)
    if m:
        pc, n = _f(m[1]), _f(m[2])
        _first(out, k, pc * n / 100, [(pc * n, 'percent_as_whole_number', 'multiplied by the percent as if it were a whole number, without dividing by a hundred'), (n / pc if pc else None, 'divided_by_the_percent', 'divided the amount by the percent number'), (n - pc, 'took_the_percent_away', 'took the percent number away as if it were an amount'), (pc * n / 10, 'divided_by_ten', 'divided by ten instead of by a hundred')])
        return out
    # one-step equations
    for pat, right, cands in (
        (r'\b([a-z])\s*\+\s*' + N + r'\s*=\s*' + N, lambda a, b: b - a, lambda a, b: [(b + a, 'same_operation', 'added to both sides instead of undoing the adding')]),
        (r'\b([a-z])\s*-\s*' + N + r'\s*=\s*' + N, lambda a, b: b + a, lambda a, b: [(b - a, 'same_operation', 'subtracted on both sides instead of undoing the subtracting')]),
        (r'\b([a-z])\s*/\s*' + N + r'\s*=\s*' + N, lambda a, b: b * a, lambda a, b: [(b / a if a else None, 'same_operation', 'divided both sides instead of undoing the dividing')])):
        m = re.search(pat, raw.replace('÷', '/'))
        if m: a, b = _f(m[2]), _f(m[3]); _first(out, k, right(a, b), cands(a, b)); return out
    m = re.search(r'(?<![\d.])' + N + r'\s*([a-z])\s*=\s*' + N, raw)
    if m and m[2] != 'x' or (m and not re.search(r'\d\s*x\s*\d', raw)):
        a, b = _f(m[1]), _f(m[3])
        if a: _first(out, k, b / a, [(b - a, 'subtracted_the_number_in_front', 'took the number in front of the letter away, instead of dividing by it'), (b * a, 'same_operation', 'multiplied both sides instead of undoing the multiplying')])
        return out
    # powers
    m = re.search(r'(\d+)\s*\^\s*(\d+)', low) or re.search(r'(\d+)([²³])', low)
    if m:
        a, e = int(m[1]), {'²': 2, '³': 3}.get(m[2]) or int(m[2])
        if e <= 12: _first(out, k, Fraction(a) ** e, [(Fraction(a * e), 'times_the_small_number', 'multiplied the number by the small raised number, instead of multiplying it by itself that many times'), (Fraction(a + e), 'added_the_small_number', 'added the small raised number')])
        return out
    # a mixed number taken from a mixed or a whole number
    m = re.search(r'(?<![\d./])(\d+)(?:\s+(\d+)\s*/\s*(\d+))?\s*-\s*(\d+)\s+(\d+)\s*/\s*(\d+)', raw)
    if m and int(m[3] or 1) and int(m[6]):
        a, b, A, B = int(m[1]), int(m[4]), Fraction(int(m[2] or 0), int(m[3] or 1)), Fraction(int(m[5]), int(m[6]))
        if A < B: _first(out, k, a + A - b - B, [(a - b + (B - A), 'smaller_fraction_first', 'took the smaller fraction from the larger one instead of breaking open a whole')])
        return out
    # two fractions with an operation between them
    m = re.search(r'(\d+)\s*/\s*(\d+)\s*([-+x÷])\s*(\d+)\s*/\s*(\d+)', raw.replace('×', 'x').replace('*', 'x'))
    if m and int(m[2]) and int(m[5]):
        a, b, op, c, d = int(m[1]), int(m[2]), m[3], int(m[4]), int(m[5]); A, B = Fraction(a, b), Fraction(c, d)
        if op == '+': _first(out, k, A + B, [(Fraction(a + c, b + d), 'added_tops_and_bottoms', 'added the top numbers and added the bottom numbers')])
        if op == '-': _first(out, k, A - B, [(Fraction(a - c, b - d) if b != d else None, 'subtracted_tops_and_bottoms', 'subtracted the top numbers and subtracted the bottom numbers')])
        if op == 'x': _first(out, k, A * B, [(Fraction(a * d, b * c) if c else None, 'cross_multiplied', 'multiplied corner to corner, which is the rule for dividing'), (Fraction(a * c, b) if b == d else None, 'kept_the_bottom_number', 'multiplied the tops but kept the bottom number the same'), (A + B, 'added_instead', 'added the fractions instead of multiplying')])
        if op == '÷' and c: _first(out, k, A / B, [(A * B, 'did_not_flip', 'multiplied without flipping the second fraction')])
        return out
    # which decimal is bigger
    dec = re.findall(r'\d+\.\d+', low)
    if len(dec) == 2 and re.search(r'bigger|greater|larger|more|compare|circle|smaller|less|least', low) and not re.search(r'[-+x/]\s*\d', low):
        x, y = sorted(dec, key=_f); want_small = bool(re.search(r'smaller|less|least', low)); right, other = (x, y) if want_small else (y, x)
        if _f(x) != _f(y) and k == _f(other):
            if (len(other) > len(right)) != want_small: out.append(('longer_is_bigger', 'read the decimal with more digits as the bigger number, the way it works for whole numbers'))
            elif len(other) != len(right): out.append(('shorter_is_bigger', 'read the decimal with fewer digits as the bigger number'))
        return out
    # brackets, then three numbers and two operations
    m = re.search(N + r'\s*([-+x/])\s*\(\s*' + N + r'\s*([-+x/])\s*' + N + r'\s*\)', low)
    if m:
        a, b, c = _f(m[1]), _f(m[3]), _f(m[5]); inner = OPS[m[4]](b, c); right = OPS[m[2]](a, inner) if inner is not None else None; first = OPS[m[2]](a, b)
        if right is not None and first is not None: _first(out, k, right, [(OPS[m[4]](first, c), 'skipped_the_brackets', 'worked from left to right and did not do the brackets first')])
        return out
    m = re.search(N + r'\s*([-+x/])\s*' + N + r'\s*([-+x/])\s*' + N, low)
    if m and '(' not in low:
        a, b, c, o1, o2 = _f(m[1]), _f(m[3]), _f(m[5]), m[2], m[4]; strong = lambda o: o in 'x/'
        if 'volume' in low and o1 == o2 == 'x': _first(out, k, a * b * c, [(a + b + c, 'added_instead', 'added the three sides instead of multiplying them'), (a * b, 'two_sides_only', 'multiplied two of the three sides')]); return out
        if strong(o2) and not strong(o1):
            inner = OPS[o2](b, c); first = OPS[o1](a, b)
            if inner is not None: _first(out, k, OPS[o1](a, inner), [(OPS[o2](first, c), 'left_to_right', 'worked from left to right instead of doing the times or the divide first')])
        return out
    # a decimal times or divided by ten, a hundred, a thousand
    m = re.search(r'(\d+\.\d+)\s*x\s*(1000|100|10)\b', low)
    if m:
        a, pw = _f(m[1]), int(m[2])
        if str(kid).strip() == m[1] + '0' * (len(m[2]) - 1): out.append(('zeros_on_the_end', 'put a zero on the end, which leaves a decimal the same size'))
        else: _first(out, k, a * pw, [(a / pw, 'slid_the_other_way', 'made the number smaller instead of bigger'), (a * pw / 10, 'one_place_short', 'moved the digits one place too few'), (a * pw * 10, 'one_place_too_far', 'moved the digits one place too far')])
        return out
    m = re.search(N + r'\s*/\s*(1000|100|10)\b(?!\s*=\s*[a-z])', low)
    if m and '.' in (m[1] + str(kid)):
        a, pw = _f(m[1]), int(m[2]); _first(out, k, a / pw, [(a * pw, 'slid_the_other_way', 'made the number bigger instead of smaller'), (a / pw * 10, 'one_place_short', 'moved the digits one place too few'), (a / pw / 10, 'one_place_too_far', 'moved the digits one place too far')]); return out
    # adding or subtracting decimals of different lengths
    m = re.search(r'(\d+(?:\.\d+)?)\s*([-+])\s*(\d+(?:\.\d+)?)', low)
    if m and ('.' in m[1] or '.' in m[3]):
        dp = lambda s: len(s.split('.')[1]) if '.' in s else 0; a, b = _f(m[1]), _f(m[3]); right = a + b if m[2] == '+' else a - b
        if dp(m[1]) != dp(m[3]):
            A, B = int(m[1].replace('.', '')), int(m[3].replace('.', '')); _first(out, k, right, [(Fraction(A + B if m[2] == '+' else abs(A - B), 10 ** max(dp(m[1]), dp(m[3]))), 'lined_up_on_the_right', 'lined the numbers up on the right-hand side instead of lining up the decimal points')])
        if not out: _first(out, k, right, [(a - b if m[2] == '+' else a + b, 'other_operation', 'subtracted instead of adding' if m[2] == '+' else 'added instead of subtracting')])
        return out
    # negative numbers
    m = re.search(r'(?<![\d.])(-?\d+)\s*([-+])\s*\(?\s*(-?\d+)\s*\)?', low)
    if m and (m[1].startswith('-') or m[3].startswith('-')):
        a, b = int(m[1]), int(m[3]); right = a + b if m[2] == '+' else a - b
        _first(out, k, Fraction(right), [(Fraction(a + b), 'minus_a_negative', 'took the number away, instead of seeing that taking away a negative adds') if m[2] == '-' and b < 0 else (None, '', ''),
                                         (Fraction(-right), 'sign_the_other_way', 'got the size right but the sign the other way round'),
                                         (Fraction(abs(a) + abs(b)), 'added_the_sizes', 'added the two sizes and dropped the signs'), (Fraction(-(abs(a) + abs(b))), 'added_the_sizes', 'added the two sizes and kept a minus sign')])
        return out
    # area of a triangle
    if 'triangle' in low and 'area' in low:
        v = [_f(x) for x in re.findall(r'\d+(?:\.\d+)?', low)]
        if len(v) == 2: _first(out, k, v[0] * v[1] / 2, [(v[0] * v[1], 'did_not_halve', 'multiplied the base by the height but did not halve it'), (v[0] + v[1], 'added_the_sides', 'added the base and the height')])
        return out
    return None

def slips(problem, kid):
    """Known slips whose answer is exactly what the kid wrote. Returns [(name, plain words)]."""
    problem = bare(problem)
    extra = more_slips(problem, kid)
    if extra is not None: return extra
    out, k, low = [], num(kid), problem.lower().replace('−', '-').replace('×', 'x').replace('*', 'x').replace('÷', '/')
    fr = re.findall(r'(\d+)\s*/\s*(\d+)', low)
    if len(fr) == 2 and re.search(r'bigger|greater|larger|more|compare|<|>|circle', low):
        (a, b), (c, d) = [(int(p), int(q)) for p, q in fr]
        small = min((Fraction(a, b), f'{a}/{b}'), (Fraction(c, d), f'{c}/{d}'))
        if Fraction(a, b) != Fraction(c, d) and same(kid, small[1]):
            if a == c: out.append(('bigger_denominator', 'picked the fraction with the bigger bottom number, as if more pieces meant a bigger piece'))
            elif b == d: out.append(('smaller_numerator', 'picked the fraction with fewer pieces shaded'))
        return out
    m = re.search(r'(\d+)\s*(?:by|x)\s*(\d+)', low)
    if m and k is not None and re.search(r'area|perimeter', low):
        a, b = int(m[1]), int(m[2])
        if 'area' in low:
            if k == 2 * (a + b): out.append(('perimeter_instead', 'added up the sides (the walk around the edge) instead of counting the squares inside'))
            elif k == a + b: out.append(('added_two_sides', 'added the two side lengths instead of multiplying them'))
        else:
            if k == a * b: out.append(('area_instead', 'multiplied the sides (the space inside) instead of adding all four sides'))
            elif k == a + b: out.append(('two_sides_only', 'added only two of the four sides'))
        return out
    if re.search(r'\d/\d', problem): return out   # a fraction's bar is not a sign to divide by, and its two numbers are not whole numbers to add
    m = re.search(r'(\d+)\s*([-+x/])\s*(\d+)', low)
    if not m or k is None: return out
    a, op, b = int(m[1]), m[2], int(m[3]); w = max(len(m[1]), len(m[3]))
    da, db = digits(a, w), digits(b, w)
    if op == '-':
        if k == int(''.join(str(abs(x - y)) for x, y in zip(da, db))) and k != a - b: out.append(('smaller_from_larger', 'in each place, took the smaller digit from the larger one instead of regrouping'))
        if k == a - b + 10 and da[-1] < db[-1]: out.append(('tens_not_reduced', 'regrouped for the ones but did not take a ten away from the tens'))
        if k == a + b: out.append(('added_instead', 'added instead of subtracting'))
    elif op == '+':
        if k == int(''.join(str((x + y) % 10) for x, y in zip(da, db))) and k != a + b: out.append(('no_carry', 'added each place but dropped the ten that should carry over'))
        if bare(kid).strip() == ''.join(str(x + y) for x, y in zip(da, db)) and k != a + b: out.append(('wrote_both_digits', 'wrote the whole sum of each place instead of carrying the ten'))
        if k == abs(a - b): out.append(('subtracted_instead', 'subtracted instead of adding'))
    elif op == 'x':
        if k == a + b: out.append(('added_instead', 'added the two numbers instead of multiplying'))
        elif k in (a * (b - 1), a * (b + 1), (a - 1) * b, (a + 1) * b): out.append(('one_group_off', 'counted one group too many or too few'))
        elif len(str(b)) == 2 and k == a * (b % 10) + a * (b // 10): out.append(('place_value_dropped', 'multiplied by the tens digit as if it were ones'))
        elif b < 10 and a > 9 and bare(kid).strip() == ''.join(str(x * b) for x in digits(a, len(str(a)))): out.append(('wrote_each_product', 'wrote the whole product of each digit instead of carrying'))
    elif op == '/':
        if b and k == a * b: out.append(('multiplied_instead', 'multiplied instead of dividing'))
        elif k == a - b: out.append(('subtracted_instead', 'subtracted instead of dividing'))
    return out

SIGN = {'+': ('added', 'adding'), '-': ('subtracted', 'subtracting'), '*': ('multiplied', 'multiplying'), '/': ('divided', 'dividing')}
def check_slips(check, kid, right):
    """Slips read off the answer key's own working, for a word problem whose printed form is words.
    Two tests, same rule as every other slip: it counts only when it lands exactly on what the kid wrote.
      one sign swapped   "8 ÷ 5 + 1 1/4" worked as "8 − 5 + 1 1/4"
      one amount left out   "12 1/2 − 2 3/4 − (2 3/4 + 1 5/8)" worked without the first 2 3/4"""
    check = bare(check); k, r = num(kid), num(right)
    if k is None or r is None or k == r or not re.search('[=≈]', check): return []
    left = re.split('[=≈]', check)[0].replace('−', '-').replace('×', '*').replace('÷', '/')
    places = len(str(kid).strip().partition('.')[2]) if re.fullmatch(r'\s*-?\d+(\.\d+)?\s*', str(kid)) else None
    # Lands on what the kid wrote: exactly, or once it is rounded to as many decimal places as the kid wrote. A whole number
    # only counts as rounded when the key itself is: otherwise 8 ÷ 3 would "explain" every 3.
    rounds = places is not None and (places > 0 or '≈' in check)
    def hit(v): return v is not None and (v == k or (rounds and v != k and round_half_up(v, places) == k))
    toks = re.findall(r'\d+ +\d+/\d+|\d+/\d+|\d+(?:\.\d+)?|[-+*/()]', left)
    if ''.join(toks).replace(' ', '') != left.replace(' ', ''): return []
    def lit(x):
        if not x[0].isdigit(): return x                                   # a sign or a bracket
        if ' ' in x: return '(F("%s")+F("%s")/F("%s"))' % tuple(re.split(r'[ /]+', x))   # a mixed number
        if '/' in x: return '(F("%s")/F("%s"))' % tuple(x.split('/'))       # a fraction
        return f'F("{x}")'
    def val(ts):
        try: return eval(''.join(lit(x) for x in ts), {'__builtins__': {}, 'F': Fraction})
        except Exception: return None
    if val(toks) is None or (val(toks) != r and round_half_up(val(toks), len(str(right).strip().partition('.')[2])) != r): return []
    show = lambda ts: ' '.join(ts).replace('*', '×').replace(' / ', ' ÷ ').replace('-', '−').replace('( ', '(').replace(' )', ')')
    out, left_out = [], None
    for i, x in enumerate(toks):   # one sign swapped. A minus right after another sign belongs to its number
        if x in SIGN and i and toks[i - 1] != '(' and toks[i - 1] not in SIGN:
            for alt in SIGN:
                if alt != x and hit(val(toks[:i] + [alt] + toks[i + 1:])):
                    out.append((f'{SIGN[alt][0]}_instead', f'{SIGN[alt][0]} where the problem needs {SIGN[x][1]} (worked {show(toks[:i] + [alt] + toks[i + 1:])} in place of {show(toks)})')); break
        if out: break
    for i, x in enumerate(toks):   # one amount left out, with the sign in front of it
        if x[0].isdigit() and i and toks[i - 1] in ('+', '-') and (i < 2 or toks[i - 2] != '(') and hit(val(toks[:i - 1] + toks[i + 1:])):
            left_out = ('left_an_amount_out', f'left one amount out of the working: the {x} (worked {show(toks[:i - 1] + toks[i + 1:])})'); break
    if out and left_out:   # two different mistakes give this answer. In a list of amounts to add, one was missed; otherwise name neither
        return [left_out] if not set(toks) & {'-', '*', '/'} else []
    return out or ([left_out] if left_out else [])

_ROWS = None
def skill_rows():
    """Sidekick's skill map, by subskill id."""
    global _ROWS
    if _ROWS is None: _ROWS = {r['subskill_id']: r for r in json.loads(coverage.SKILLMAP.read_text())}
    return _ROWS

def fits(it):
    """Whether the key's own working ends in the key's answer. "3/5 > 3/8" fits the answer 3/5 when the question asks for the
    greater one, and 3/8 when it asks for the smaller one."""
    answer, check = num(it['answer']), str(it['check'])
    if answer is None: return True
    sides = re.fullmatch(r'\s*([^<>=≈≤≥≠]+?)\s*([<>])\s*([^<>=≈≤≥≠]+?)\s*', check)
    if sides:
        low, high = (sides[1], sides[3]) if sides[2] == '<' else (sides[3], sides[1])
        asks = [bool(re.search(words, str(it.get('problem', '')).lower())) for words in (r'\b(greater|greatest|bigger|biggest|larger|largest|more|most)\b', r'\b(less|least|smaller|smallest|fewer|fewest)\b')]
        return asks[0] != asks[1] and num(high if asks[0] else low) == answer
    return check_fact(f"({re.split('[=≈]', check)[-1]}) = {it['answer']}") is True

def brief(F):
    """Pick what to teach from one page's findings and write the brief for the lesson writer."""
    rows = skill_rows()
    notes, wrong, right, blank, unjudged, held, fresh = [], [], [], [], [], [], []
    for it in F['items']:
        tag = f"item {it.get('n', '?')}"
        if it.get('mode') == 'from_start' and not it.get('hold'):
            # No answer of the child's to compare: the lesson works this one out from the start, so only its own answer key
            # has to hold when code re-works it (a key that cannot be re-worked is not enough).
            blank.append(it)
            if it.get('check'):
                r = check_fact(it['check'])
                if r is not True: notes.append(f'{tag}: the answer key "{it["check"]}" does not hold ({r}); left out'); continue
                if not fits(it): notes.append(f'{tag}: the answer "{it["answer"]}" does not match its own working "{it["check"]}"; left out'); continue
                it['key'] = 'worked again by code'
            elif it.get('worked') and it.get('answer'): it['key'] = 'worked again by code, from the problem itself'
            else: notes.append(f'{tag}: no answer key that code can re-work; left out'); continue
            fresh.append(it); continue
        if not str(it.get('kid_answer', '')).strip() and not it.get('unsure'): blank.append(it); continue   # not attempted is not a miss
        if it.get('unsure'): notes.append(f'{tag}: the reader was not sure what is written ({it["unsure"]}); left out'); continue
        if it.get('check'):
            r = check_fact(it['check'])
            if r is not True: notes.append(f'{tag}: the answer key "{it["check"]}" does not hold ({r}); left out'); continue
            if not fits(it): notes.append(f'{tag}: the answer "{it["answer"]}" does not match its own working "{it["check"]}"; left out'); continue
            it['key'] = 'worked again by code'
        else: it['key'] = 'worked again by code, from the problem itself' if it.get('worked') else 'not checkable by code; goes to the second reader'
        it['correct'] = same(it['kid_answer'], it['answer']) or (num(it['answer']) is None and it.get('marked') == 'right')   # a written explanation cannot be compared by code, so the teacher's tick on the page decides it
        if num(it['answer']) is not None and it.get('marked') in ('right', 'not right') and (it.get('marked') == 'right') != it['correct']: notes.append(f"{tag}: the page is marked {it['marked']} but the arithmetic says otherwise; the arithmetic is used")
        if it['correct']: right.append(it); continue
        if not it.get('check') and not it.get('marked'): unjudged.append(it); continue   # words that code cannot compare, on a page with no mark: nobody here may call them a miss
        if it.get('hold'): held.append(it); continue   # the caller is not sure enough of this one to teach from it (for example its grade was left open)
        it['slips'] = slips(it['problem'], it['kid_answer']) or (check_slips(it['check'], it['kid_answer'], it['answer']) if it.get('check') else [])
        row = rows.get(it.get('subskill_id') or '')
        if not row: notes.append(f'{tag}: skill "{it.get("subskill_id")}" is not in the skill map; left out'); continue
        it['row'] = row; wrong.append(it)
    if blank: notes.append(f"{len(blank)} item(s) not attempted, so not counted as misses: {', '.join(str(i.get('n')) for i in blank)}")
    if unjudged: notes.append(f"{len(unjudged)} written answer(s) that code cannot compare and the page does not mark, set aside: {', '.join(str(i.get('n')) for i in unjudged)}")
    if held: notes.append(f"{len(held)} item(s) held back because their marking was not sure: {', '.join(str(i.get('n')) for i in held)}")
    parent = lambda sid: sid.rsplit('-', 1)[0]   # 5.NF.B.3-1 and 5.NF.B.3-2 are two steps of one skill, so a miss on each counts as two misses on that skill
    got_it = not wrong and F.get('mode') == 'got_it'
    from_start = not wrong and F.get('mode') == 'from_start'
    if got_it:
        # Nothing on the page was missed: take one of the problems the child got right one step further. Only a right answer
        # the page marked right and code re-worked to the same answer (findings.apply_key) is started from.
        ok = [it for it in right if it.get('mode') == 'got_it' and it.get('key', '').startswith('worked') and rows.get(it.get('subskill_id') or '')]
        if not ok: return {'target': None, 'notes': notes + ['nothing to teach: no miss, and no right answer that code re-worked to start from'], 'kit_md': None}
        for it in ok: it['row'], it['slips'] = rows[it['subskill_id']], []
        same_parent = {}
        for it in right: same_parent[parent(it.get('subskill_id') or '')] = same_parent.get(parent(it.get('subskill_id') or ''), 0) + 1
        steps = lambda it: len(re.findall(r'[+\-×x*÷/]', re.split('[=≈]', it.get('check') or '')[0]))   # more steps is more to take further
        def score(it): return min(steps(it), 3) + same_parent.get(parent(it['subskill_id']), 0) + (1 if it.get('confidence') == 'clear' else 0) + (2 if it['key'] == 'worked again by code' else 0)
        ok.sort(key=score, reverse=True); t = ok[0]; row = t['row']; wrong = []
        by_skill, by_parent = {t['subskill_id']: []}, {parent(t['subskill_id']): [t]}
    elif from_start:
        # Nothing on the page has an answer to start from: work one of its problems out with the child from the start.
        # The page's most common skill comes first, then a key code re-worked itself, then a clearly read one, then page order.
        ok = [it for it in fresh if rows.get(it.get('subskill_id') or '')]
        if not ok: return {'target': None, 'notes': notes + ['nothing to teach: no miss, no right answer, and no problem whose answer key code re-worked'], 'kit_md': None}
        for it in ok: it['row'], it['slips'] = rows[it['subskill_id']], []
        same_parent = {}
        for it in F['items']: same_parent[parent(it.get('subskill_id') or '')] = same_parent.get(parent(it.get('subskill_id') or ''), 0) + 1
        def score(it): return same_parent.get(parent(it['subskill_id']), 0) + (1 if it.get('confidence') == 'clear' else 0) + (1 if it['key'] == 'worked again by code' else 0)
        ok.sort(key=score, reverse=True); t = ok[0]; row = t['row']; wrong = []
        by_skill, by_parent = {t['subskill_id']: []}, {parent(t['subskill_id']): [t]}
    else:
        if not wrong: return {'target': None, 'notes': notes + ['nothing to teach: no answer that could be checked is a sure miss'], 'kit_md': None}
        by_skill, by_parent = {}, {}
        for it in wrong: by_skill.setdefault(it['subskill_id'], []).append(it); by_parent.setdefault(parent(it['subskill_id']), []).append(it)
        def score(it): return (3 if it['slips'] else 0) + len(by_parent[parent(it['subskill_id'])]) + (1 if it.get('confidence') == 'clear' else 0) + (1 if it['key'].startswith('worked') else 0)
        wrong.sort(key=score, reverse=True); t = wrong[0]; row = t['row']
    ready, planned = coverage.suggest(row)
    prev = rows.get(row.get('builds_on_subskill') or '')
    lesson_id = F.get('lesson_id') or re.sub(r'[^a-z0-9]+', '-', f"{F['kid'].get('name') or 'lesson'}-{t.get('n', 'x')}-{row['subskill_id']}".lower()).strip('-')
    out = {
        'lesson_id': lesson_id, 'kid': F['kid'], 'page': F.get('page', {}),
        'item': {k: t.get(k) for k in ('n', 'ref', 'problem', 'kid_answer', 'kid_work', 'answer', 'check', 'key') if t.get(k) is not None},
        'slip': {'confirmed_by_code': [s[1] for s in t['slips']], 'reader_says': t.get('slip', ''), 'typical_for_skill': row.get('common_misconception', '')},
        'skill': {k: row.get(k) for k in ('subskill_id', 'subject', 'grade', 'domain', 'skill', 'subskill', 'parent_explain', 'home_tip')},
        'builds_on': {'subskill_id': prev['subskill_id'], 'subskill': prev['subskill']} if prev else None,
        'same_skill_misses': len(by_skill[t['subskill_id']]),
        'related_misses': [{'n': it.get('n'), 'problem': it['problem'], 'kid_answer': it['kid_answer'], 'subskill_id': it['subskill_id'], 'subskill': it['row'].get('subskill'), 'what_the_page_shows': it.get('slip', '')} for it in by_parent[parent(t['subskill_id'])] if it is not t],
        'not_attempted': [{'n': it.get('n'), 'problem': it['problem']} for it in blank if it is not t],
        'set_aside': [{'n': it.get('n'), 'problem': it['problem'], 'kid_answer': it['kid_answer'], 'answer': it['answer']} for it in unjudged],
        'got_right': [{'n': it.get('n'), 'problem': it['problem'], 'subskill_id': it.get('subskill_id')} for it in right if it is not t],   # what the child can already do: the lesson can lean on it
        'pieces': {'suggested': {p: PIECES[p]['what'] for p in ready}, 'would_help_but_not_built': planned},
        'also_missed': [{'n': it.get('n'), 'problem': it['problem'], 'kid_answer': it['kid_answer'], 'answer': it['answer'], 'subskill_id': it['subskill_id'], 'what_the_page_shows': it.get('slip', ''), 'score': score(it)} for it in wrong[1:]],
        'notes': notes,
    }
    if got_it:
        # The child got this one right: there is no slip of theirs to fix. What other children often get wrong here is kept
        # so the lesson can show it as a trap to watch for, never as something this child did.
        out['mode'] = 'got_it'
        out['slip'] = {'confirmed_by_code': [], 'reader_says': '', 'typical_for_skill': row.get('common_misconception', '')}
        out['same_skill_misses'] = 0
    if from_start:
        # The page shows no answer of the child's for this one: nothing of theirs is shown or judged. What other children
        # often get wrong here is kept so the lesson can show it as a trap to watch for, never as something this child did.
        out['mode'] = 'from_start'
        out['slip'] = {'confirmed_by_code': [], 'reader_says': '', 'typical_for_skill': row.get('common_misconception', '')}
        out['same_skill_misses'] = 0
        out['item']['kid_answer'], out['item']['kid_work'] = '', ''
    return {'target': out, 'notes': notes, 'kit_md': catalog.kit_md(['write'] + list(ready), row.get('subject'))}   # the kit slice: these pieces in full, the rest one line each

def skill_list(grades, subject='Math'):
    """The skill list the reader is handed for one page: every skill for these grades and this subject, one per line."""
    want = {g.strip().lower() for g in grades.split(',')}
    return [f"{r['subskill_id']} | {r['skill']} | {r['subskill']}" for r in json.loads(coverage.SKILLMAP.read_text())
            if str(r['grade']).lower() in want and r['subject'].lower().startswith(subject.lower()[:4])]
