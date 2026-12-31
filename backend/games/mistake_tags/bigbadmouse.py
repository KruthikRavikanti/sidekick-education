"""Big Bad Mouse: "times as many" read from an equation, and written as one. All numbers come from the problem itself."""
import re

from backend.games.mistakes import rule

_AS = r'times as (?:many|much|long|tall|big|heavy|high|old|far|large|wide|deep|fast)'


def _text(text):
    return re.sub(r'(?<=\d)\s*[x×*·]\s*(?=\d)', ' × ', re.sub(r'^\s*\d+[.)]\s+', '', text))


def reads(w):
    """(times, one, big, what is asked: 'times', 'one' or 'big') when the problem compares two amounts with one `times as many`. Else None."""
    t = _text(w.text)
    if re.search(r'times (?:more|fewer|less)|\btwice\b|\d\.\d|\d/\d|in all|altogether|together|total|how many more|difference|fewer|\bleft\b|write an? ', t):
        return None
    eq = re.search(r'(?<![\d×])(\d+) = (\d+) × (\d+)(?! ×)', t) or re.search(r'(?<![\d×] )(?<!\d)(\d+) × (\d+) = (\d+)', t)
    if eq:
        a, b, c = map(int, eq.groups()); big, k, one = (a, b, c) if ' = ' in eq[0].split('×')[0] else (c, a, b)
        rest = t.replace(eq[0], ' ', 1)
        if big != k * one:
            return None
        if re.search(rf'\b{big} is (?:_+|how many|\?) ?{_AS} as {one}\b', rest):
            return k, one, big, 'times'
        if re.search(rf'\b{big} is {k} {_AS} as (?:what|_+|\?|which)', rest):
            return k, one, big, 'one'
        return None
    found = re.findall(rf'\b(\d+) {_AS}\b', t)
    numbers = [int(x) for x in re.findall(r'(?<![\d.])\d+(?!\.\d)', t)]
    if len(found) == 1 and len(numbers) == 2 and numbers[1] == int(found[0]) and w.right is not None and numbers[0] == numbers[1] * w.right and re.search(rf'\b{numbers[0]} is {found[0]} {_AS} as (?:what|which|_+|\?)', t):   # "18 is 3 times as many as what number?"
        return numbers[1], int(w.right), numbers[0], 'one'
    if len(found) == 1 and len(numbers) == 2 and w.right == numbers[0] * numbers[1] and re.search(rf'\b(?:what|which) (?:number|amount) is {found[0]} {_AS} as {numbers[1]}\b|\b{found[0]} {_AS} as {numbers[1]} is (?:_+|\?|what)', t):   # "What number is 5 times as many as 8?"
        return numbers[0], numbers[1], numbers[0] * numbers[1], 'big'
    if not found and len(numbers) == 2 and re.search(rf'(?:_+|\?|how many) ?{_AS}', t) and min(numbers) > 1 and w.right == max(numbers) / min(numbers):   # "36 is ___ times as many as 9", or a story with both amounts
        return int(w.right), min(numbers), max(numbers), 'times'
    if len(found) == 1 and len(numbers) == 2 and re.search(r'^[^?]*\b\d+\b[^?]*\. [^?.]*' + rf'\b{found[0]} {_AS}(?! as [\w ]*\d)', t):   # "Leo has 6. Kim has 3 times as many."
        k = int(found[0]); one = numbers[0] if numbers[1] == k else None
        if one and (w.right is None or w.right == k * one):
            return k, one, k * one, 'big'
    return None


def said(w, one):
    """The one number the child gives: "24", or the second of "4, 24" when both bars are filled in."""
    numbers = re.findall(r'(?<![\d.])\d+(?![\d.]*\d)', w.words)
    return int(numbers[0]) if len(numbers) == 1 else int(numbers[1]) if len(numbers) == 2 and int(numbers[0]) == one and re.fullmatch(r'\s*\d+\s*(?:,|and)\s*\d+\s*', w.words) else None


def sentence(w):
    """(big, times, one) when an equation is asked for "18 is 3 times as many as 6" or "3 times as many as 6 is 18". Else None."""
    t = _text(w.text)
    if not re.search(r'equation|write it|build it|number sentence|with numbers', t):
        return None
    a = re.search(rf'(?<![\d.])(\d+)(?: \w+)? is (\d+) {_AS} as (\d+)\b', t); b = re.search(rf'(?<![\d.])(\d+) {_AS} as (\d+)(?: \w+)? is (\d+)\b', t)
    big, k, one = map(int, a.groups()) if a else (int(b[3]), int(b[1]), int(b[2])) if b else (0, 0, 0)
    return (big, k, one) if big and big == k * one and k > 1 and one > 1 else None


def equation(w, signs):
    """The child's equation as (number, number, result)."""
    t = re.sub(r'\s+', '', w.words)
    one = re.fullmatch(rf'(\d+)[{signs}](\d+)=(\d+)', t); two = re.fullmatch(rf'(\d+)=(\d+)[{signs}](\d+)', t)
    return tuple(map(int, one.groups())) if one else (int(two[2]), int(two[3]), int(two[1])) if two else None


@rule('times_as_more_than')
def _(w):
    q = reads(w)
    if not q:
        eq = re.search(r'(\d+) = (\d+) × (\d+)', _text(w.text)); return bool(eq) and int(eq[1]) == int(eq[2]) * int(eq[3]) and bool(re.fullmatch(rf'{eq[1]} is {eq[2]} more than {eq[3]}\.?', w.words.strip()))
    k, one, big, asked = q; n = said(w, one)
    slip = {'times': big - one, 'one': big - k, 'big': one + k}[asked]; true = {'times': k, 'one': one, 'big': big}[asked]
    return n is not None and n == slip != true or bool(re.search(rf'\b{big} is {k} more than {one}\b', w.words))


@rule('first_one_does_not_count')
def _(w):
    q = reads(w)
    if not q:
        return False
    k, one, big, asked = q; n = said(w, one)
    if asked == 'times':   # 2 times as many as 2: 4 - 2 is 2, not this
        return n is not None and k > 2 and n == k - 1 != big - one
    return asked == 'big' and n == (k + 1) * one and n not in (one + k, big)


@rule('writes_plus_for_times')
def _(w):
    q, e = sentence(w) or _told(w), equation(w, '+'); return bool(q and e) and sorted(e[:2]) == sorted(q[1:]) and e[2] == q[0] and sum(q[1:]) != q[0]


def _told(w):
    """(big, times, one) in any sentence or story with just these three numbers: "Ana read 27 pages. That is 3 times as many as the 9 pages Ben read." """
    t = _text(w.text); k = re.findall(rf'\b(\d+) {_AS}\b', t); numbers = [int(x) for x in re.findall(r'(?<![\d.])\d+(?![\d.]*\d)', t)]
    if len(k) != 1 or len(numbers) != 3 or not re.search(r'equation|number sentence', t): return None
    k = int(k[0]); numbers.remove(k); one, big = sorted(numbers); return (big, k, one) if big == k * one and k > 1 and one > 1 else None


@rule('multiplies_the_big_number')
def _(w):
    t = _text(w.text); shown = re.search(rf'(\d+) is (\d+) {_AS} as (\d+)\b.*?(?<!\d)(\d+) × (\d+) = (\d+)', t)
    if shown and w.yes and re.match(r'(?:no|false)\b', w.answer.casefold()):   # "Can it be written as 32 × 8 = 4?" and the child says it can
        big, k, one, a, b, c = map(int, shown.groups()); return big == k * one and k > 1 and sorted((a, b)) == sorted((big, k)) and c == one
    q, e = sentence(w) or _told(w), equation(w, 'x×*·'); return bool(q and e) and sorted(e[:2]) == sorted((q[0], q[1])) and e[2] == q[2]
