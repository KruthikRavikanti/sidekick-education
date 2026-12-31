"""Wobble Wash: bar graphs in grade 2. The heights of the bars a child drew, and comparing two bars."""
import re

from backend.games.mistakes import F, rule

_FILL = r'(?:(?:for|who|kids|children|students|people|like|liked|chose|picked|voted|the) )*'


def _one(word):
    return re.sub(r's$', '', word)


def _amounts(text):
    """{'dog': 4, 'cat': 6} from "4 dogs, 6 cats", "7 for dogs" or "dogs: 4". A thing with two different numbers is left out."""
    found, twice = {}, set()
    pairs = [(b, a) for a, b in re.findall(rf'(?<![\d./])(\d+) {_FILL}([a-z]+)', text)] + re.findall(r'([a-z]+) ?[:=]? ?(\d+)(?![\d/]|\.\d| [a-z])', text)
    for word, number in pairs:
        word = _one(word)
        if found.setdefault(word, int(number)) != int(number):
            twice.add(word)
    return {word: number for word, number in found.items() if word not in twice}


def _bars(w):
    """(the numbers of the list, the heights the child gave them) in the same order, or None. At least 3 bars."""
    if not re.search(r'\bgraph|\bbars?\b', w.text) or re.search(r'how many (?:more|fewer|less)|each (?:square|box|picture|symbol)|altogether|in all', w.text):
        return None
    mine, asked = _amounts(w.words), _amounts(w.text)
    names = [word for word in mine if word in asked]
    if len(names) >= 3 and len(names) == len(mine):
        return [asked[word] for word in names], [mine[word] for word in names]
    listed, wrote = [int(x) for x in re.findall(r'\d+', w.text)], [int(x) for x in re.findall(r'\d+', w.words)]
    if not re.search('[a-z]', w.words) and len(listed) == len(wrote) >= 3:
        return listed, wrote
    return None


def _lines(list_):
    order = sorted(set(list_) - {0})
    return [order.index(value) + 1 if value else 0 for value in list_]


def _side(w):
    """The numbers along the side of a bar graph: only the ones of the list were written, or a number was left out because nobody has it."""
    if not re.search(r'\bbar graph\b|\bscale\b', w.text) or re.search(r'\bby (?:twos|fives|tens|2s?|5s?|10s?)\b', w.text): return False
    skip = re.search(r'\b(?:leave|leave out|skip) (?:the )?(?:number |line )?(\d+)\b', w.text)
    if skip and re.search(r'\b(?:true|can|okay|ok)\b', w.text) and re.search(r'\b(?:side|scale|graph)\b', w.text): return w.yes and w.answer.casefold().startswith(('f', 'n'))
    if not re.search(r'\b(?:what|which) numbers\b[^?]*\b(?:side|scale|axis|left)\b', w.text): return False
    list_, wrote = {int(n) for n in re.findall(r'\d+', w.text)} - {0}, [int(n) for n in re.findall(r'\d+', w.words)]
    return len(list_) >= 3 and [n for n in wrote if n] == sorted(list_) and max(list_) > len(list_)


def _one_bar(w):
    """One bar is asked: its place in the list instead of its number. Silent when that is also the number of another bar."""
    m = re.search(r'\b(?:which line|how many lines|how high|how tall)\b[^?]*\b(?:the|will) (?:the )?([a-z]+) bar\b', w.text); know = _amounts(w.text)
    if not m or len(know) < 3 or _one(m[1]) not in know: return False
    mine = know[_one(m[1])]; place = sorted(set(know.values()) - {0}).index(mine) + 1 if mine else 0
    return place != mine and w.k == place and place not in know.values()


def _asked_bar(w):
    """(its number, its place in the list, the other numbers) when one bar, or one name in a list of words, is asked for."""
    m = re.search(r'\b(?:how high|how tall|how many (?:lines|squares|boxes))\b[^?]*\bbar for (?:the )?([a-z]+)\b', w.text) or re.search(r'\b(?:how high|how tall|which line|how many lines)\b[^?]*\bthe ([a-z]+) bar\b', w.text); know = _amounts(w.text)
    if m and len(know) >= 3 and _one(m[1]) in know:
        mine = know[_one(m[1])]; return mine, sorted(set(know.values())).index(mine) + 1, [n for word, n in know.items() if word != _one(m[1])]
    listed = re.search(r':((?: ?[a-z]+,){4,} ?(?:and )?[a-z]+)\.', w.text); m = re.search(r'\bhow many (?:pictures|squares|stickers|[a-z]+)\b(?:[^?]*\bfor (?:the )?([a-z]+))?', w.text)
    if listed and m:
        words = [_one(x) for x in re.findall('[a-z]+', listed[1])]; who = _one(m[1] or re.search(r'how many ([a-z]+)', w.text)[1]); n = words.count(who)
        if n: return n, 0, [words.count(x) for x in set(words) - {who}]
    return None


@rule('scale_skips_numbers')
def _(w):
    after = re.search(r'\bbars? (?:of|for|with) ([\d, and]+)\..*\b0, 1, 2(?:, \d+)*\b.*\bnext line\b', w.text)
    if after: last = int(re.findall(r'\d+', re.search(r'\b0, 1, 2(?:, \d+)*', w.text)[0])[-1]); bars = [int(n) for n in re.findall(r'\d+', after[1])]; return w.k is not None and w.k != last + 1 and w.k == min((b for b in bars if b > last), default=None)
    if _side(w) or _one_bar(w): return True
    q = _bars(w)
    return bool(q) and q[0] != q[1] and q[1] == _lines(q[0])


@rule('miscounts_a_category')
def _(w):
    one = _asked_bar(w)
    if one: return w.k is not None and abs(w.k - one[0]) == 1 and w.k != one[1] and w.k not in one[2]
    q = _bars(w)
    if not q or q[1] == _lines(q[0]):
        return False
    return sorted(abs(a - b) for a, b in zip(*q)) == [0] * (len(q[0]) - 1) + [1]


def _compared(w):
    """(the taller bar, the shorter bar, the other bars) when the question compares exactly two bars of a graph."""
    two, all_ = w.two('-'), re.findall(r'(?<![\d./])\d+(?![\d/]|\.\d)', w.text)
    if len(all_) == 2 and ' than ' not in w.text and re.search(r'\bhow many (?:more|fewer)\b|_+ (?:more|fewer)\b', w.text) and two and sorted(all_) == sorted((two[0], two[2])):   # "12 sunny days and 6 rainy days. How many more sunny days?"
        high, low = max(map(int, all_)), min(map(int, all_))
        return (high, low, []) if low and high != low and w.right in (None, high - low) else None
    m = re.search(rf'how many (?:more|fewer|less) (?:[a-z]+ )*?([a-z]+) than {_FILL}([a-z]+)(?! (?:and|or|plus)\b)', w.text)
    if not m or re.search(r'each (?:square|box|picture|symbol)|together', w.text):
        return None
    know, two = _amounts(w.text), w.two('-')
    pair = [know.get(_one(m[1])), know.get(_one(m[2]))]
    if None in pair:
        if not w.check or not two or not (two[0].isdigit() and two[2].isdigit()):
            return None
        pair, know = [int(two[0]), int(two[2])], {}
    high, low = max(pair), min(pair)
    if low < 1 or high == low or (w.right is not None and w.right != high - low):
        return None
    return high, low, [number for word, number in know.items() if word not in (_one(m[1]), _one(m[2]))]


def _said(w, value):
    return w.says(F(value)) and not re.search(r'[+=]', w.words)


@rule('gives_the_whole_bar')
def _(w):
    q = _compared(w)
    return bool(q) and _said(w, q[0]) and q[0] not in q[2]


@rule('adds_to_compare')
def _(w):
    q = _compared(w)
    return bool(q) and _said(w, q[0] + q[1]) and q[0] + q[1] not in q[2]
