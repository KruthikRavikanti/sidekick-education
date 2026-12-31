"""Rules for Sync or Swim (6.EE.B.7): x + p = q with one side left alone, and stories written as the wrong equation."""
import re

from backend.games.mistakes import F, rule

_N = r'\d+(?:\.\d+)?(?:/\d+)?'


def _equation(w):
    """`x + 9 = 23`, `9 + x = 23`, `n - 6 = 15` or any of them turned round: (sign, p, q) when there is exactly one such equation."""
    text = re.sub(r'\s+', ' ', w.text); number = rf'(?<![\d.])({_N})(?!\d|\.\d|/\d)'; found = []
    for pattern, order in ((rf'(?<![\w.])[a-z] ?([+-]) ?{number} ?= ?{number}(?! ?[-+*/a-z(]\w?)', 'spq'), (rf'{number} ?\+ ?[a-z] ?= ?{number}(?! ?[-+*/(])', 'pq'), (rf'(?<![-+*/] )(?<![-+*/]){number} ?= ?[a-z] ?([+-]) ?{number}(?! ?[-+*/])', 'qsp'), (rf'(?<![-+*/] )(?<![-+*/]){number} ?= ?{number} ?\+ ?[a-z]\b', 'qp')):
        for m in re.finditer(pattern, text):
            got = dict(zip(order, m.groups())); found.append((got.get('s', '+'), F(got['p']), F(got['q'])))
    return found[0] if len(found) == 1 and text.count('=') == 1 else None


def _value(text):
    """The number at the end: 28 in `m + 12 = 40; m = 28`, 52 in `12 + 40 = 52` or `52`."""
    text = str(text).replace('−', '-').replace('$', '').casefold(); last = re.search(rf'(?:^|[a-z] ?= ?|= ?)(-? ?{_N})(?: ?[a-z ]+)?\s*\.?\s*$', text.strip())
    return F(last[1].replace(' ', '')) if last else None


@rule('adds_instead_of_subtracts')
def _(w): q = _equation(w); return bool(q) and q[0] == '+' and q[1] > 0 and _value(w.kid) == q[1] + q[2] != _value(w.answer)


@rule('clears_one_side_only')
def _(w): q = _equation(w); return bool(q) and q[1] > 0 and _value(w.kid) == q[2] != _value(w.answer)


def _story(w):
    """The two numbers of a story: (the smaller, the bigger)."""
    if '=' in w.text: return None
    found = [F(v) for v in re.findall(rf'(?<![\d.]){_N}', re.sub(r'(?<=\d),(?=\d{3})', '', w.text))]
    return tuple(sorted(found)) if len(found) == 2 and found[0] != found[1] else None


def _writes(text, small, big):
    """`b + 6 = 42`, in any order."""
    text = re.sub(r'[\s$]', '', str(text).casefold()).replace('−', '-'); a, b = re.escape(str(small)), re.escape(str(big))
    return bool(re.search(rf'(?<![\w.])(?:[a-z]\+{a}|{a}\+[a-z])={b}(?!\d)|(?<![\d.]){b}=(?:[a-z]\+{a}|{a}\+[a-z])(?![\w.])', text))


def _times(text, small, big):
    """`6b = 42`, `6 × b = 42` or `b × 6 = 42`."""
    text = re.sub(r'[\s$()]', '', str(text).casefold()); a, b = re.escape(str(small)), re.escape(str(big))
    return bool(re.search(rf'(?<![\w.])(?:{a}[·×*]?[a-z]|[a-z][·×*]{a})={b}(?!\d)|(?<![\d.]){b}=(?:{a}[·×*]?[a-z]|[a-z][·×*]{a})(?![\w.])', text))


@rule('sets_up_backwards')
def _(w):
    q = _story(w); more = bool(re.search(r'\bcosts? \$?\d+(?:\.\d+)? more than\b', w.text)) and _value(w.answer) is not None
    if q and more and _writes(w.answer, *q):   # the shirt costs $12 more than the hat: 12 + 33 = h
        return bool(re.fullmatch(rf'(?:{q[0]}\+{q[1]}|{q[1]}\+{q[0]})=[a-z]|[a-z]=(?:{q[0]}\+{q[1]}|{q[1]}\+{q[0]})', re.sub(r'[\s$]', '', w.words)))
    if not q or not (_value(w.answer) == q[1] - q[0] or _writes(w.answer, *q)) or not re.search(r'\bin all\b|\baltogether\b|\bnow\b|\bin the end\b|\bthen (?:has|had|have|there)\b|\bafter that\b|\bends? up\b', w.text): return False
    if re.search(r'\b(?:spen[dt]s?|los[et]s?|gave|gives|sold|sells|ate|eats|used|uses|left)\b', w.text): return False
    kid = re.sub(r'[\s$]', '', w.words); turned = rf'(?:{q[0]}\+{q[1]}|{q[1]}\+{q[0]})=(?:[a-z]|{q[0] + q[1]})|[a-z]=(?:{q[0]}\+{q[1]}|{q[1]}\+{q[0]})'
    return _value(w.kid) == q[0] + q[1] or bool(re.fullmatch(turned, kid))


@rule('one_group_and_some_more')
def _(w):
    q = _story(w)
    if not q or not q[0] or not (_value(w.answer) == q[1] / q[0] or _times(w.answer, *q)) or not re.search(r'\b(?:equal(?:ly)?|each|every|per|same|cost|costs|identical|share[ds]?)\b', w.text): return False
    if re.search(r'\bmore\b|\bplus\b|\bdifference\b', w.text): return False
    return _writes(w.words, *q) or (_value(w.kid) == q[1] - q[0] and not re.search(r'[+*×]|\d[a-z]', w.words))
