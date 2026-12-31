"""Ten in a Coat: ten ones are one ten, and a teen is a ten and some ones. Read from the numbers in the problem."""
import re

from backend.games.mistakes import rule


def _numbers(text):
    return [int(x) for x in re.findall(r'\d+', text)]


@rule('loses_an_opened_ten')
def _(w):
    tens = re.search(r'\b(\d) tens? ?(?:=|is|are) ?(\d) tens? (?:and|\+) [?_]+ ones?', w.text)
    if tens: return int(tens[1]) > int(tens[2]) and w.right == 10 * (int(tens[1]) - int(tens[2])) and w.k == 0
    opened = re.search(r'\bopen(?:s|ed)? (?:1|one|a) ten (?:in|of|from) (\d\d)\b[^?_]*\b(\d) tens? (?:and|\+) [?_]+ ones?', w.text)
    if opened: whole, left = int(opened[1]), int(opened[2]); return left == whole // 10 - 1 and w.right == whole - 10 * left and w.k == whole % 10
    q = re.search(r'\b(\d\d) ?(?:is|=|has|equals|as) ?(\d) tens? (?:and|\+) (?:how many|[?_]+)(?: more)? ones?', w.text)
    if not q: return False
    whole, tens = int(q[1]), int(q[2])
    return tens < whole // 10 and whole % 10 > 0 and w.k == whole % 10


@rule('calls_ten_ones_ten_tens')
def _(w):
    told = re.search(r'\b(\d0) ones? (?:is|are|=|equals?|makes?)(?: the same as| equal to)? \1 tens\b', w.text)
    if told: return w.yes and bool(re.match(r'(?:false|no)\b', w.answer.casefold()))
    q = re.search(r'\b(\d\d)\b(?! ?tens)', w.text)
    if not q or not re.search(r'how many (?:tens|groups of ten)|[?_]+ tens?\b', w.text) or re.search(r'\d ?tens|[+×÷]', w.text): return False
    whole, said = int(q[1]), _numbers(w.words)
    if not said or whole < 10 or re.match(r'\d+ ones?\b', w.words) or len(_numbers(re.sub(r'groups of 10|bags of 10', '', w.text))) != 1: return False
    return said[0] in (whole, whole // 10 * 10) and (len(said) == 1 or (len(said) == 2 and said[1] in (0, whole % 10)))


@rule('one_in_a_teen_is_just_one')
def _(w):
    q = re.search(r'\bthe 1 in (?:the number )?(1\d)\b', w.text)
    return bool(q) and q[1] != '11' and 'how many tens' not in w.text and bool(re.fullmatch(r'(?:it means |just |only )?(?:1|one)(?: ones?| one)?\.?', w.words.strip()))


@rule('counts_the_ten_again')
def _(w):
    both = re.search(r'\b(1[1-9]) ?(?:is|=|has|equals) ?[?_]+ tens? (?:and|\+) [?_]+ ones?', w.text)
    if both: return _numbers(w.words) in ([1, int(both[1])], [10, int(both[1])]) and _numbers(w.answer) == [1, int(both[1]) - 10]
    teen = [n for n in _numbers(w.text) if n != 10]
    if len(teen) == 1 and 10 < teen[0] < 20 and re.search(r'\b(?:one|a|1)\b[^.?]*\b(?:ten|10)\b', w.text) and re.search(r'how many\b[^.?]*\b(?:left|extra|loose|more|over|not in)\b', w.text) and w.right == teen[0] - 10: return w.k == teen[0]
    q = (re.search(r'\b(1\d) ?(?:is|=|has|equals) ?(?:1|one|a) ten (?:and|\+) (?:how many|[?_]+)(?: more)? ones?', w.text) or re.search(r'\b(1\d) ?= ?10 ?\+ ?(?:[?_]|$)', w.text)
         or re.search(r'\b10 ?\+ ?[?_]+ ?= ?(1\d)\b', w.text) or re.search(r'how many ones are left\b.*\b(?:1|one) ten (?:out of|from) (1\d)\b', w.text))
    return bool(q) and int(q[1]) > 10 and w.k == int(q[1])
