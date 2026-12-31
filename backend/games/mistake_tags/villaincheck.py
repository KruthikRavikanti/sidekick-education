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
    text = re.sub(r"(?:^|(?<=[.;,] ))([a-z][a-z' ]*): ?(\d+)(?=[.;,]|$)", r'\2 \1', text)   # Art but no music: 22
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


def _two_groups(w):
    """8 play a sport but have no job, and 12 play a sport and have a job. How many play a sport in all? (8, 12)"""
    seen = _parts(w)
    if not seen or not re.search(r'\bin all\b|\btotal\b|\baltogether\b', seen[1]) or not re.search(r'how many|number', seen[1]) or re.search(_NOT + r'|\bboth\b|\bneither\b|percent|%', seen[1]) or re.search(r'\d/\d|\d\.\d|%', w.text): return None
    facts = [(int(n), c) for n, c in re.findall(r'(?<!\d)(\d+)\s+([^\d.,;:]+)', re.sub(r',? (?:and )(?=\d)', ', ', seen[0]))]
    if len(facts) != 2: return None
    only, both = ([f for f in facts if bool(re.search(_NOT, f[1])) == no] for no in (True, False))
    if len(only) != 1 or len(both) != 1 or not re.search(r'\bboth\b|\band\b', both[0][1]): return None
    fact = _stems(re.split(_NOT, only[0][1])[0]); return (only[0][0], both[0][0]) if fact & _stems(seen[1]) and fact & _stems(both[0][1]) else None


@rule('leaves_out_the_both')
def _(w):
    pair = _two_groups(w)
    if pair: return pair[0] != pair[1] and _said(w) == pair[0] and _one(w.answer) == sum(pair)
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


def _share(text):
    """75%, 0.75 or 3/4 as 0.75."""
    found = re.findall(r'\d+/\d+|\d*\.\d+|\d+', str(text))
    if len(found) != 1: return None
    value = int(found[0].split('/')[0]) / int(found[0].split('/')[1]) if re.fullmatch(r'\d+/0*[1-9]\d*', found[0]) else float(found[0]) if '/' not in found[0] else None
    return value / 100 if value is not None and ('%' in str(text) or 'percent' in str(text) or value > 1) else value


def _other_total(w):
    """40 ride the bus, 10 of them were late, 25 were late in all: (10, 40, 25). The last one can also be a sum: 24 of these and 8 of those."""
    seen = _parts(w) or (re.sub(r'what[^.?]*', '', w.text), ' '.join(re.findall(r'what[^.?]*', w.text)))
    if not re.search(r'percent|%|relative frequenc|what (?:fraction|part|share)', seen[1]) or re.search(r'\d/\d|\d\.\d|%', seen[0]): return None
    stems = lambda text: {re.sub(r'(.)\1$', r'\1', x) for x in _stems(text)}; ask = stems(seen[1])
    of = re.findall(r'(?<!\d)(\d+) ([^\d.;]*?)[.,;] ?(?:and )?(\d+) of (?:them|those|these|the)\b', seen[0]); numbers = re.findall(r'\d+', seen[0])
    if len(of) == 2 and len(numbers) == 4 and sum(bool(re.search(_NOT, f[1])) for f in of) == 1:
        yes, no = sorted(of, key=lambda f: bool(re.search(_NOT, f[1]))); return int(yes[2]), int(yes[0]), int(yes[2]) + int(no[2])
    if len(of) != 1 or len(numbers) != 3: return None
    group, both = int(of[0][0]), int(of[0][2]); last = next(n for n in numbers if n not in (of[0][0], of[0][2])) if len(set(numbers)) == 3 else None
    if last is None or re.search(_NOT, seen[0]): return None
    clause = next(c for c in re.split(r'[.,;]', seen[0]) if re.search(rf'(?<!\d){last}(?!\d)', c)); shared = stems(clause) & ask   # its own fact, not everybody who was asked
    return (both, group, int(last)) if shared - stems(of[0][1]) else None


@rule('percent_of_the_other_group')
def _(w):
    seen, kid, key = _other_total(w), _share(w.kid), _share(w.answer)
    if seen and kid is not None and key is not None:
        both, group, other = seen; same = lambda x, y: abs(x - y) < 0.0051
        return both < min(group, other) and not same(both / group, both / other) and same(key, both / group) and same(kid, both / other)
    q, said, right = survey(w), _said(w), _one(w.answer)
    if not q or said is None or right is None or not re.search(r'percent|%', q[3]) or 'all' in q[3].split() or not re.search(r'%|percent', w.words + w.answer):
        return False
    both, one, two, _ = q; share = lambda other: 100 * both / (both + other)
    near = lambda x, y: abs(x - y) < 0.51 and (x == round(y) or abs(x - y) < 0.06)
    if abs(share(one[0]) - share(two[0])) < 1.5:
        return False
    return near(right, share(one[0])) and near(said, share(two[0])) or near(right, share(two[0])) and near(said, share(one[0]))
