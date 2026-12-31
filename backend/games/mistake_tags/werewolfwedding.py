"""Werewolf Wedding: hours and minutes in a story, and how many halves (thirds, fourths) of a unit there are. All numbers come from the problem itself."""
import re
from fractions import Fraction

from backend.games.mistakes import F, rule

# how many of the smallest unit of its family one unit is
_SIZE = {'km': (1, 100000), 'kilometer': (1, 100000), 'm': (1, 100), 'meter': (1, 100), 'cm': (1, 1), 'centimeter': (1, 1), 'kg': (2, 1000), 'kilogram': (2, 1000), 'g': (2, 1), 'gram': (2, 1),
         'l': (3, 1000), 'liter': (3, 1000), 'ml': (3, 1), 'milliliter': (3, 1), 'yard': (4, 36), 'yd': (4, 36), 'foot': (4, 12), 'feet': (4, 12), 'ft': (4, 12), 'inch': (4, 1), 'inches': (4, 1), 'pound': (5, 16), 'lb': (5, 16), 'ounce': (5, 1), 'oz': (5, 1),
         'gallon': (6, 16), 'quart': (6, 4), 'pint': (6, 2), 'cup': (6, 1), 'hour': (7, 3600), 'hr': (7, 3600), 'minute': (7, 60), 'min': (7, 60), 'second': (7, 1), 'sec': (7, 1)}
_UNIT = '|'.join(sorted(_SIZE, key=len, reverse=True))
_HM = r'(?<![\d./:])(\d+) ?(?:hours?|hrs?)\b\.?(?:,? (?:and )?(\d+) ?(?:minutes?|mins?)\b)?|(?<![\d./:])(\d+) ?(?:minutes?|mins?)\b'


def _one(text):
    """The only number in a text, with or without its unit. Else None."""
    found = re.findall(r'\d+ \d+/\d+|\d+/\d+|\d+\.\d+|\d+', text.replace(',', ''))
    return F(found[0]) if len(found) == 1 and not re.search(r'/0+$', found[0]) else None


@rule('ignores_units')
def _(w):
    text = re.sub(r'(?<=\d),(?=\d{3}\b)', '', w.text)
    seen = [(int(n), *_SIZE[u]) for n, u in re.findall(rf'(?<![\d./])(\d+)[ -]?({_UNIT})s?\b', text)]
    right = _one(w.answer)
    if len(seen) != 2 or right is None or w.k is None or seen[0][1] != seen[1][1] or seen[0][2] == seen[1][2]:
        return False
    (a, _x, p), (b, _y, q) = seen
    small = min(p, q)
    if p % small or q % small:
        return False
    big, less = Fraction(a * p, small), Fraction(b * q, small)
    if w.k == right:
        return False
    return (right == abs(big - less) and w.k == abs(a - b)) or (right == big + less and w.k == a + b)


def _spans(text):
    """Every amount of time in hours and minutes: [(hours, minutes), ...]."""
    return [(int(h or 0), int(m or 0) if h else int(only)) for h, m, only in re.findall(_HM, text)]


@rule('hour_as_a_hundred_minutes')
def _(w):
    if re.search(r'\d/\d+ (?:of an )?(?:hours?|hrs?|minutes?)|\d\.\d+ (?:hours?|hrs?)|\bhalf\b|quarter|seconds?\b|\bdays?\b|\beach\b|\bper\b|every|times as', w.text):
        return False
    spans, clocks = _spans(w.text), re.findall(r'(?<!\d)(\d{1,2}):(\d\d)(?!\d)', w.text)
    if clocks:   # 1 hour 45 minutes after 8:40 is not 9:85
        said, right = re.search(r'(?<!\d)(\d{1,2}):(\d\d)(?!\d)', w.kid), re.search(r'(?<!\d)(\d{1,2}):(\d\d)(?!\d)', w.answer)
        if len(clocks) != 1 or len(spans) != 1 or not said or not right:
            return False
        (h, m), (dh, dm) = (int(clocks[0][0]), int(clocks[0][1])), spans[0]
        for sign in (1, -1):
            real, made = h * 60 + m + sign * (dh * 60 + dm), h * 100 + m + sign * (dh * 100 + dm)
            if (real - int(right[1]) * 60 - int(right[2])) % 720 == 0 and made > 0:
                return (made - int(said[1]) * 100 - int(said[2])) % 1200 == 0 and said[0] != right[0]
        return False
    if not spans or len(spans) > 2 or not any(h for h, _m in spans):
        return False
    if len(spans) == 2 and re.search(r'\b(?:longer|shorter|more time|less time|longest|shortest)\b', w.text) and re.search(r'\bor\b|\band\b', w.text) and not re.search(r'how (?:much|many)', w.text):   # "Which is longer, 130 minutes or 2 hours?"
        kid = _spans(w.words)
        if len(kid) != 1 or kid[0] not in spans: return False
        other = spans[1 - spans.index(kid[0])]; true, slip = (lambda q: q[0] * 60 + q[1]), (lambda q: q[0] * 100 + q[1]); sign = -1 if re.search(r'shorter|less time|shortest', w.text) else 1
        return (true(kid[0]) - true(other)) * sign < 0 < (slip(kid[0]) - slip(other)) * sign
    real, made = [h * 60 + m for h, m in spans], [h * 100 + m for h, m in spans]
    answer, kid = _spans(w.answer.casefold()), _spans(w.words)
    right = answer[0][0] * 60 + answer[0][1] if len(answer) == 1 else _one(w.answer)
    if right is None and len(spans) == 1 and re.search(r'how many minutes|in minutes|= ?[?_]* ?min', w.text):
        right = real[0]
    ways = [(real[0], made[0])] if len(spans) == 1 else [(real[0] + real[1], made[0] + made[1]), (abs(real[0] - real[1]), abs(made[0] - made[1]))]
    made = {b for a, b in ways if a == right}
    if len(made) != 1:
        return False
    slip = made.pop()
    if len(kid) == 1 and kid[0][0]:   # 2 hours 70 minutes
        h, m = kid[0]
        return h * 100 + m == slip and h * 60 + m != right
    return slip != right and w.k is not None and w.k == slip and not re.search(r'hours?|hrs?', w.words)


@rule('part_counted_once')
def _(w):
    right = _one(w.answer)
    if right is None or w.k is None or w.k == right:
        return False
    amounts = [F(x) for x in w.amounts if not re.search(r'/0+$', str(x))]
    for size in {x for x in amounts if x > 1 and x.denominator > 1}:
        for n in {x for x in amounts if x.denominator == 1 and x > 1}:
            if right == n * size and w.k == n * (size // 1) + size % 1:
                return True
    return False


@rule('takes_half_not_how_many_halves')
def _(w):
    right = _one(w.answer)
    if right is None or w.k is None or w.k == right:
        return False
    text = re.sub(r'\b(?:one[- ]|a )?(half|third|fourth|quarter|fifth)\b(?=[- ](?:of )?(?:an? )?[a-z])', lambda m: {'half': '1/2', 'third': '1/3', 'fourth': '1/4', 'quarter': '1/4', 'fifth': '1/5'}[m[1]], w.text)
    found = [F(x) for x in re.findall(r'\d+ \d+/\d+|\d+/\d+|\d+\.\d+|\d+', text) if not re.search(r'/0+$', x)]
    parts, wholes = {x for x in found if 0 < x < 1}, [x for x in found if x >= 1 and x.denominator == 1]
    if len(parts) != 1 or not wholes or len(wholes) > 2:
        return False
    part = parts.pop()
    if part.numerator != 1:
        return False
    amounts = [wholes[0]] if len(wholes) == 1 else [wholes[0] - wholes[1]]   # the second whole number: what was used up before
    return any(n > 0 and right == n / part and w.k == n * part for n in amounts)
