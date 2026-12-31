"""The mistakes of Grandpa Rex's Teeth: 23 × 45 as 3 rows and 20 rows, and as four partial products."""
import re

from backend.games.mistakes import rule

_NUMBER = r'\d{1,3}(?:,\d{3})+(?!\d)|\d+'


def _product(w, first, second):
    """`23 × 45`, `23 x 45`, `23 times 45` or `23 by 45` in the problem, or else in the answer key's own working."""
    for text in (w.text, w.check.casefold()):
        found = re.findall(rf'(?<![\d.,/])({first})\s*(?:×|x|\*|times|by)\s*({second})(?!\d|[.,/]\d)', text)
        if len({tuple(sorted(pair)) for pair in found}) == 1:
            return int(found[0][0]), int(found[0][1])
    return None


def _two_digits(w):
    for text in (w.text, w.check.casefold()):   # "a garden is 32 feet by 21 feet", also when its partial products 30 × 20 and 2 × 1 stand beside it
        found = {tuple(sorted(map(int, pair))) for pair in re.findall(r'(?<![\d.,/])(\d{2})(?: (?:feet|foot|ft|inches|in|yards|yd|meters|m|cm|tiles|squares))?\s*(?:×|x|\*|times|by)\s*(\d{2})(?!\d|[.,/]\d)', text)}
        whole = [pair for pair in found if all(n % 10 for n in pair)]
        if len(whole) == 1 and all(set(pair) <= {n // 10 * 10 for n in whole[0]} | {n % 10 for n in whole[0]} for pair in found - set(whole)):
            return whole[0]
    pair = _product(w, r'\d{2}', r'\d{2}')
    return pair if pair and all(n % 10 for n in pair) else None


def _parts(a, b):
    """The four partial products, tens times tens first."""
    return [a // 10 * 10 * (b // 10) * 10, a // 10 * 10 * (b % 10), a % 10 * (b // 10) * 10, a % 10 * (b % 10)]


def _listed(w, *parts):
    """The child wrote exactly these numbers, in any order."""
    whole = [int(n.replace(',', '')) for n in re.findall(_NUMBER, w.words)]
    apart = [int(n) for n in re.findall(r'\d+', w.words)]   # 200,100,70,35 without spaces
    return sorted(parts) in (sorted(whole), sorted(apart))


@rule('two_partial_products_only')
def _(w):
    pair = _two_digits(w)
    if not pair:
        return False
    tens, _, _, ones = _parts(*pair)
    return w.says(tens + ones)


@rule('tens_digit_used_as_ones')
def _(w):
    pair = _two_digits(w)
    if not pair:
        return False
    a, b = pair
    return w.says(a * (b % 10) + a * (b // 10), b * (a % 10) + b * (a // 10))


@rule('times_one_part_only')
def _(w):
    pair = _two_digits(w)
    if pair:
        tens, _, _, ones = _parts(*pair)
        return _listed(w, tens, ones) or w.says(tens + ones)
    pair = _product(w, r'\d', r'\d{2}') or _product(w, r'\d{2}', r'\d')
    if not pair:
        return False
    one, two = sorted(pair)
    if one < 2 or not two % 10:
        return False
    made = (one * (two // 10) * 10, two % 10)
    return _listed(w, *made) or w.says(sum(made))


@rule('ten_tens_make_ten')
def _(w):
    pair = _two_digits(w)
    if pair:
        parts = _parts(*pair)
        slip = [parts[0] // 10] + parts[1:]
        if _listed(w, *slip) or w.says(sum(slip)):
            return True
    pair = _product(w, r'\d0', r'\d0')
    return bool(pair) and all(pair) and w.says(pair[0] * pair[1] // 10)
