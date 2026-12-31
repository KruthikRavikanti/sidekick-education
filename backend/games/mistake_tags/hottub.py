"""Rules for Hot Tub Street (6.SP.A.2): what a child writes about a list of data. Each works from the numbers in the problem."""
import re
from fractions import Fraction

from backend.games.mistakes import F, rule

_ONE = r'\d+(?:\.\d+)?'
_LIST = re.compile(rf'(?<![\d./]){_ONE}(?:(?:\s*,\s*(?:and\s+)?|\s+and\s+){_ONE}){{4,}}(?![\d/])')


def _data(w):
    """The numbers of the longest list in the problem, in order of size. Five or more, or None."""
    lists = [[F(n) for n in re.findall(_ONE, text)] for text in _LIST.findall(w.text)]
    return sorted(max(lists, key=len)) if lists else None


def _median(s): n = len(s); return s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2
def _asks_about_all(w): return bool(re.search(r'\bdescribe|\bcent(?:er|re)|\bspread|\bshape|\bdistribution|\btypical|\bmedian|\bmiddle (?:value|number|score)', w.text)) and not re.search(r'\boutlier|\bhighest|\blargest|\bgreatest|\bbiggest|\bmaximum|\bcluster', w.text)


def _center_said(w):
    """The one number the child calls the center: the only number written, or the one right after the word."""
    if w.k is not None: return w.k
    match = re.search(rf'\b(?:cent(?:er|re)\w*|middle|typical)\b[^\d.,;]{{0,25}}({_ONE})', w.words)
    return F(match[1]) if match else None


@rule('describes_only_the_highest')
def _(w):
    s = _data(w)
    return bool(s) and _asks_about_all(w) and w.says(s[-1]) and _median(s) != s[-1]


@rule('center_halfway_between_ends')
def _(w):
    s = _data(w)
    if not s or not re.search(r'\bcent(?:er|re)|\btypical|\bdescribe|\bmedian|\bmiddle (?:value|number|score)', w.text) or not _asks_about_all(w) or re.search(r'\b(?:mean|average|midrange|range|quartile|mode)\b', w.text): return False
    half, mean = (s[0] + s[-1]) / 2, sum(s, Fraction(0)) / len(s)
    # where the halfway spot could be meant as the median, the mean or a value that is really there, nothing is claimed
    if any(abs(half - other) < (s[-1] - s[0]) / 10 for other in (_median(s), mean)) or half in s or half == w.right: return False
    if 'spread' in w.text and half == s[-1] - s[0]: return False   # it may be the range
    return _center_said(w) == half


_ALONE = r"\boutlier|\bunusual\b|\bfar (?:away )?from (?:all )?(?:of )?(?:the )?(?:others?|rest|everybody|everyone)\b"


def _far(s):
    """Values that stand alone, at least four usual steps from the nearest other one."""
    steps = sorted(b - a for a, b in zip(s, s[1:]) if b > a)
    if len(steps) < 2: return []
    usual = steps[(len(steps) - 1) // 2]
    return [v for i, v in enumerate(s) if min([v - s[i - 1]] if i else [s[1] - v], default=0) >= 4 * usual and (i == len(s) - 1 or s[i + 1] - v >= 4 * usual)]


@rule('says_there_is_no_outlier')
def _(w):
    s = _data(w)
    return bool(s and _far(s)) and re.search(_ALONE, w.text) is not None and (w.no or bool(re.search(r"\bnone\b|\bno outliers?\b|\b(?:isn't|is not) (?:an outlier|one)\b", w.words)))


@rule('outlier_is_always_the_biggest')
def _(w):
    if re.search(r'\b(?:biggest|largest|highest|greatest)\b[^.?]*\bis always (?:an|the) outlier', w.text): return w.yes and re.match(r'(?:false|no)\b', w.answer.casefold()) is not None
    s = _data(w)
    if not s or not re.search(_ALONE, w.text) or re.search(r'\bnot an? outlier|\bwithout\b|\bremove', w.text) or s[-1] in _far(s): return False
    steps = [b - a for a, b in zip(s, s[1:])]
    said = re.search(rf'({_ONE}) is (?:an|the) outlier', w.text)   # "True or false? 20 is an outlier." and the child says true
    if said: return F(said[1]) == s[-1] and w.yes and re.match(r'(?:false|no|f)\b', w.answer.casefold()) is not None and steps[-1] <= sorted(steps)[len(steps) // 2]
    # its neighbor is close: nearer than others are, or no farther than the usual step
    return (steps[-1] < max(steps) or steps[-1] <= sorted(steps)[len(steps) // 2]) and w.says(s[-1])
