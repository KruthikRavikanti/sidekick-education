"""Hamster FM: 10 more and 10 less than a number up to 99. All numbers come from the problem itself."""
import re

from backend.games.mistakes import rule


def ten(w, way):
    """The number a problem starts with when it asks for 10 more (way '+') or 10 less (way '-') than one two-digit number. Else None."""
    text = re.sub(r'^\s*\d+[.)]\s+', '', w.text); text = re.sub(r'\bten\b', '10', text); text = re.sub(r'\b(?:1|one|a) 10\b', '10', text)
    if re.search(r'\bhundreds? chart\b', text): text = re.sub(r'\bdown (?:one|1) row\b', 'add 10', re.sub(r'\bup (?:one|1) row\b', 'take away 10', text))   # one row of the chart is ten
    numbers = [int(x) for x in re.findall(r'(?<![\d.,/])\d+(?![\d/]|[.,]\d)', text)]
    if len(numbers) != 2 or 10 not in numbers or re.search(r'10s\b|\btens\b|each|times|groups|how many (?:more|fewer|less)', text):
        return None
    n = numbers[1] if numbers[0] == 10 else numbers[0]
    more = re.search(r'\b10 (?:more|greater|bigger)\b|\+|\b(?:add|adds|plus|gets|got|finds|found|buys|bought|come|comes|join|joins)\b', text)
    less = re.search(r'\b10 (?:less|fewer|smaller)\b|(?<=\d) ?- ?(?=\d)|\b(?:minus|subtract|take away|takes away|takes|gives|gave|eats|ate|loses|lost|sold|used|leave|leaves)\b', text)
    if bool(more) == bool(less) or bool(more) != (way == '+') or not 10 < n < 100:
        return None
    if re.search(r'(?<!\d)10 ?- ?\d', text) or (w.right is not None and w.right != n + (10 if way == '+' else -10)):
        return None
    return n


@rule('adds_one_for_ten')
def _(w): n = ten(w, '+'); return n is not None and w.says(n + 1)
@rule('counts_the_start_too')
def _(w): n = ten(w, '+'); return n is not None and w.says(n + 9)
@rule('takes_one_from_the_ones')
def _(w): n = ten(w, '-'); return n is not None and w.says(n - 1)
@rule('takes_one_from_both_digits')
def _(w): n = ten(w, '-'); return n is not None and n % 10 > 0 and w.says(n - 11)
