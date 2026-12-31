"""Villain Coat Check: two facts about every person, their totals, and percents of the right group. All numbers come from the problem itself."""
import re

from backend.games.mistakes import rule

_NOT = r"\b(?:no|not|only|without|don't|doesn't|do not|does not|never)\b"
_DULL = {'have', 'has', 'with', 'that', 'this', 'they', 'also', 'many', 'much', 'total', 'number', 'people', 'person', 'persons', 'students', 'student', 'kids', 'kid', 'children', 'adults', 'teens', 'members', 'guests', 'who', 'what', 'percent', 'there', 'both', 'does', 'like', 'likes', 'plays', 'play', 'own', 'owns', 'are', 'the', 'and', 'but', 'for', 'only', 'not', 'without', 'all', 'how', 'did', 'said', 'were', 'was', 'altogether', 'survey', 'know', 'from', 'neither', 'percentage', 'owner', 'owners'}


def _stems(text):
    return {re.sub(r'(?:ing|ers?|es|s)$', '', word) for word in re.findall(r"[a-z]{3,}", text) if word not in _DULL} - {''}


def _parts(w):
    """(the facts, the question). The question is the last sentence that asks."""
    text = re.sub(r'^\s*\d+[.)]\s+', '', w.text)
    ask = re.search(r'([^.?!;:]*\?)[^?]*$', text)
    return (text[:ask.start(1)], ask[1]) if ask else None


def survey(w):
    """({'both', 'one', 'two', 'neither'}, words of fact one, words of fact two, the question) from three or four groups that never overlap. Else None."""
    seen = _parts(w)
    if not seen or re.search(r'\d/\d|\d\.\d|%', seen[0]):
        return None
    both, only = [], []
    for number, clause in re.findall(r'(?<!\d)(\d+)\s+([^\d.,;:]+)', re.sub(r',? (?:and )(?=\d)', ', ', seen[0])):
        if re.search(r'\bneither\b|\bnone\b|\bnor\b', clause):
            continue
        negated = re.search(_NOT, clause)
        if negated:
            keep = clause[:negated.start()] if negated[0] != 'only' else clause
            only.append((int(number), _stems(keep)))
        elif re.search(r'\bboth\b|\band\b', clause):
            both.append(int(number))
    if len(both) != 1 or len(only) != 2 or not only[0][1] or not only[1][1] or only[0][1] & only[1][1]:
        return None
    return both[0], only[0], only[1], seen[1]


def _said(w):
    numbers = re.findall(r'(?<![\d.])\d+(?:\.\d+)?', w.words)
    return float(numbers[0]) if len(numbers) == 1 else None


def _one(text):
    numbers = re.findall(r'(?<![\d.])\d+(?:\.\d+)?', str(text)); return float(numbers[0]) if len(numbers) == 1 else None


@rule('leaves_out_the_both')
def _(w):
    q = survey(w)
    if not q or re.search(_NOT + r'|\bboth\b|\bneither\b|percent|fraction|%|\bmore\b|\bfewer\b|\bless\b', q[3]) or not re.search(r'how many|total|number', q[3]):
        return False
    both, one, two, ask = q; words = _stems(ask); hit = [n for n, fact in (one, two) if fact & words]
    return len(hit) == 1 and both > 0 and _said(w) == hit[0] and _one(w.answer) in (None, both + hit[0])


@rule('totals_inside')
def _(w):
    seen = _parts(w)
    if not seen or not re.search(r'\b(?:but|with)\b.*' + _NOT + r'|' + _NOT, seen[1]) or not re.search('how many', seen[1]) or re.search(r'\d/\d|\d\.\d|%', w.text):
        return False
    facts = [(int(n), c) for n, c in re.findall(r'(?<!\d)(\d+)\s+([^\d.,;:]+)', re.sub(r',? (?:and )(?=\d)', ', ', seen[0]))]
    if any(re.search(_NOT + r'|neither', c) for _, c in facts):
        return False
    both = [n for n, c in facts if re.search(r'\bboth\b|\band\b', c)]; asked = _stems(re.split(_NOT, seen[1])[0])
    total = [n for n, c in facts if not re.search(r'\bboth\b|\band\b', c) and _stems(c) & asked]
    return len(both) == 1 and len(total) == 1 and total[0] > both[0] and _said(w) == total[0] and _one(w.answer) in (None, total[0] - both[0])


@rule('compares_counts')
def _(w):
    numbers = [int(x) for x in re.findall(r'(?<![\d.])\d+(?![\d.%]*\d|%)', w.text)]; said = [int(x) for x in re.findall(r'(?<![\d.])\d+(?![\d.]*\d)', w.words)]
    if '%' in w.words or 'percent' in w.words or len(said) != 2 or not re.search(r'compar|associat|more likely|less likely|more often|more common', w.text):
        return False
    choice = re.search(r'compare (\d+) (?:with|to|and) (\d+),? or (\d+)% (?:with|to|and) (\d+)%', w.text)
    if choice:
        return sorted(said) == sorted((int(choice[1]), int(choice[2])))
    pairs = re.findall(r'\bof (?:the )?(\d+)\b[^.\d]*?(\d+)\b(?!%)', w.text)
    return len(pairs) == 2 and pairs[0][0] != pairs[1][0] and sorted(said) == sorted(int(b) for _, b in pairs)


@rule('percent_of_the_other_group')
def _(w):
    q, said, right = survey(w), _said(w), _one(w.answer)
    if not q or said is None or right is None or not re.search(r'percent|%', q[3]) or 'all' in q[3].split() or not re.search(r'%|percent', w.words + w.answer):
        return False
    both, one, two, _ = q; share = lambda other: 100 * both / (both + other)
    near = lambda x, y: abs(x - y) < 0.51 and (x == round(y) or abs(x - y) < 0.06)
    if abs(share(one[0]) - share(two[0])) < 1.5:
        return False
    return near(right, share(one[0])) and near(said, share(two[0])) or near(right, share(two[0])) and near(said, share(one[0]))
