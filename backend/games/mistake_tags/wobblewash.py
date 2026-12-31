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


@rule('scale_skips_numbers')
def _(w):
    q = _bars(w)
    return bool(q) and q[0] != q[1] and q[1] == _lines(q[0])


@rule('miscounts_a_category')
def _(w):
    q = _bars(w)
    if not q or q[1] == _lines(q[0]):
        return False
    return sorted(abs(a - b) for a, b in zip(*q)) == [0] * (len(q[0]) - 1) + [1]


def _compared(w):
    """(the taller bar, the shorter bar, the other bars) when the question compares exactly two bars of a graph."""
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
