"""Wrap Party: a sum told in words, and what a sum in brackets says before anybody adds. The rules read the sum itself, not only its answer."""
import re
from fractions import Fraction

from backend.games.mistakes import rule

_N = r'\d+(?:\.\d+)?'


def _plain(text):
    text = re.sub(r'(?<=\d),(?=\d{3}(?!\d))', '', str(text or '').casefold())
    for sign, ways in (('*', '×·∙'), ('/', '÷:'), ('-', '−–')):
        text = re.sub(f'[{ways}]', sign, text)
    text = re.sub(r'(?<=[\d)])\s*x\s*(?=[\d(])', '*', text)
    return re.sub(r'\s+', ' ', text.replace('[', '(').replace(']', ')')).strip(' .')


def tree(text):
    """'2 x (8 + 7)' as ('*', (2, ('+', (7, 8)))): the order does not matter for + and x, it does for - and ÷. None when it is anything else."""
    text = re.sub(r'(?<=[\d)])\s*(?=\()', '*', _plain(text).split('=')[0].strip())
    if not re.fullmatch(r'[\d.()+*/ -]+', text):
        return None
    marks, at = re.findall(rf'{_N}|[()+*/-]', text), 0

    def flat(sign, a, b):
        both = sum(([*x[1]] if isinstance(x, tuple) and x[0] == sign else [x] for x in (a, b)), [])
        return sign, tuple(sorted(both, key=repr))

    def join(a, sign, b):
        return flat(sign, a, b) if sign in '+*' else (sign, (a, b))

    def level(signs, deeper):
        nonlocal at
        value = deeper()
        while at < len(marks) and marks[at] in signs:
            sign = marks[at]
            at += 1
            value = join(value, sign, deeper())
        return value

    def single():
        nonlocal at
        mark = marks[at]
        at += 1
        if mark == '(':
            value = level('+-', lambda: level('*/', single))
            if marks[at] != ')':
                raise ValueError
            at += 1
            return value
        return Fraction(mark)

    try:
        value = level('+-', lambda: level('*/', single))
    except (IndexError, ValueError):
        return None
    return value if at == len(marks) and isinstance(value, tuple) else None


def _right(w):
    """The sum the words ask for: the answer, or the left side of the answer key's working."""
    return next(((t, tree(t)) for t in (w.answer, w.check) if tree(t)), (None, None))


def _turned(node):
    """The same sum with its one subtraction turned round. None when it has none, or more than one."""
    found = 0

    def walk(x):
        nonlocal found
        if not isinstance(x, tuple):
            return x
        sign, inside = x[0], [walk(y) for y in x[1]]
        if sign == '-':
            found += 1
            inside.reverse()
        return sign, tuple(sorted(inside, key=repr) if sign in '+*' else inside)

    made = walk(node)
    return made if found == 1 else None


@rule('writes_subtract_from_as_heard')
def _(w):
    kid, (_, right) = tree(w.kid), _right(w)
    heard = re.search(r'\b(?:subtract(?:ed|ing)?|tak(?:e|en|ing)|minus(?:ed)?)\b[^.;]*\b(?:from|away from)\b|(?<!is )\b(?:less|fewer) than\b', w.text)
    return bool(heard and kid and right) and kid != right and kid == _turned(right)


@rule('leaves_out_the_brackets')
def _(w):
    """One pair of brackets put into the child's row of numbers and signs makes it the right sum."""
    kid, (_, right) = tree(w.kid), _right(w)
    text = _plain(w.kid).split('=')[0]
    if not kid or not right or kid == right or '(' in text:
        return False
    marks = re.findall(rf'{_N}|[+*/-]', text)
    return any(tree(' '.join([*marks[:i], '(', *marks[i:j], ')', *marks[j:]])) == right for i in range(0, len(marks), 2) for j in range(i + 3, len(marks) + 1, 2))


def _brackets(w):
    """`3 x (1,846 + 250)` in the problem: (its sign, the number outside, the parts, the sign between them). None when there are none, or two different ones."""
    text, found = _plain(w.text), set()
    for m in re.finditer(rf'(?:(?<![\d.])(\d+)\s*\*\s*)?\(({_N}) ?([+-]) ?({_N})\)(?:\s*([*/])\s*(\d+))?', text):
        if bool(m[1]) == bool(m[5]):
            return None
        found.add(('*' if m[1] else m[5], int(m[1] or m[6]), Fraction(m[2]), m[3], Fraction(m[4])))
    return found.pop() if len(found) == 1 else None


def _words(w):
    text = _plain(w.kid)
    for word, number in (('one', 1), ('two', 2), ('three', 3), ('four', 4), ('five', 5), ('six', 6), ('seven', 7), ('eight', 8), ('nine', 9), ('ten', 10)):
        text = re.sub(rf'\b{word}\b', str(number), text)
    return text


@rule('times_read_as_that_many_more')
def _(w):
    q, text = _brackets(w), _words(w)
    if not q or q[1] < 2 or re.search(r'\btimes\b|\bas (?:much|many|big|large)\b|\d/\d|half|third|fourth|quarter|fifth', text):
        return False
    way = r'(?:more|bigger|larger|greater|higher)' if q[0] == '*' else r'(?:less|smaller|fewer|lower)'
    return bool(re.search(rf'(?<![\d.]){q[1]} {way}\b|\b{way} by {q[1]}(?![\d.])', text)) and re.findall(_N, text) == [str(q[1])]


@rule('outside_number_on_one_part')
def _(w):
    q, text = _brackets(w), _words(w)
    if not q or q[1] < 2:
        return False
    sign, k, a, between, b = q
    # the problem itself sets the sum beside the one without brackets: is 5 x (420 + 36) the same as 5 x 420 + 36? Which is bigger?
    flat = re.search(rf'(?<![\d.(]){k} ?\* ?{a} ?{re.escape(between)} ?{b}(?![\d.)])', _plain(w.text)) if sign == '*' else None
    if flat and re.search(r'\bsame\b|\bequal\b|=|\bbigger\b|\bgreater\b|\bmore\b|\bcompare\b', w.text):
        return not re.search(r'^(?:yes|true|the same|same|equal|they are)\b', w.answer.casefold()) and (w.yes or w.words.strip() == '=') and not re.search(r'\bnot\b|\d', w.words)
    # 3 x (1581 + 893) = 3 x 1581 + ___
    if sign == '*' and re.search(rf'\) ?= ?{k} ?\* ?{a} ?{re.escape(between)} ?_+', _plain(w.text)):
        return bool(re.fullmatch(_N, text)) and Fraction(text) == b and bool(re.search(rf'{k} ?\* ?{b}|^{b * k}$', _plain(w.answer)))
    # 4 x (135 + 48) pens in 4 boxes: how many of the second kind? 48
    if sign == '*' and between == '+' and w.k is not None and re.fullmatch(_N, text) and w.right == b * k and w.k == b and a != b:
        return bool(re.search(r'\bhow many\b', w.text)) and not re.search(r'\b(?:one|each|every|1) (?:box|bag|pack|set|basket|table|group)\b[^.]*\?', w.text)
    does = (lambda x: x * k) if sign == '*' else (lambda x: x / k)
    join = (lambda x, y: x + y) if between == '+' else (lambda x, y: x - y)
    if w.k is not None and re.fullmatch(_N, text):
        return w.says(join(does(a), b), join(a, does(b)))
    kid = tree(text)
    if kid:
        def one(x):
            return ('*', tuple(sorted((Fraction(k), x), key=repr))) if sign == '*' else ('/', (x, Fraction(k)))
        pairs = [(one(a), b), (a, one(b))]
        return kid in [('+', tuple(sorted(p, key=repr))) if between == '+' else ('-', p) for p in pairs]
    # "3 times as big as 1,846", and not a word about the other part
    # "3 times 1,846 and then plus 250": the outside number on the first part, the second part plain
    if sign == '*' and re.search(rf'(?<![\d.]){k} (?:times|\*) {a}(?:,? (?:and )?(?:then )?|\W+)(?:plus|\+|add|and|with|minus|take away) ?(?:a plain |just |only )?{b}$', text) and not re.search(r'\bsum\b|\bboth\b|\ball\b|\btotal\b|\btogether\b', text): return True
    said = re.search(rf'(?<![\d.]){k} times (?:as (?:big|large|much|many|great) as|bigger than|larger than|more than|greater than) ({_N})$', text) if sign == '*' else None
    return bool(said) and Fraction(said[1]) in (a, b) and a != b
