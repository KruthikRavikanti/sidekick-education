"""Chipmunk Cheeks: put-together stories and retelling. What came, what went and what was there first is read from the story itself."""
import re

from backend.games.mistakes import rule

_AWAY = r'\b(?:away|left the|leave|gave|gives|ate|eats|eaten|popped|pops|broke|lost|loses|fell|falls|took|takes|went home|go home|hopped off|jumped off|got off|flew|flies|swam off|ran off|melted|sold|(?:jump|jumps|jumped|hop|hops|hopped|swim|swims|swam|run|runs|ran|walk|walks|walked|roll|rolls|rolled|crawl|crawls|crawled) (?:off|away|into|out|home))\b'
_COME = r'\b(?:more|came|comes|come|joined|join|arrived|got on|hopped on)\b'
_GIVEN = r'\b(?:gave|gives|brought|brings|bought|buys|found|finds|got|gets|picked|picks|made|makes)\b.*\bmore\b'   # Mom gave him 5 more: they come
_OTHER = r'how many (?:more|fewer)|how much more|difference|\bthan\b|\d ?[-+=/.]\d'


def _numbers(w):
    return [int(x) for x in re.findall(r'\d+', re.sub(r'^\s*\d+[.)]\s+', '', w.text))]


def together(w):
    """The two groups of a put-together story (nothing comes, nothing goes), or None."""
    found = _numbers(w)
    if len(found) != 2 or 0 in found or 'how many' not in w.text or re.search(_OTHER, w.text) or re.search(_AWAY, w.text) or re.search(r'\b(?:left|more|came|come|comes|joined|each|every)\b', w.text):
        return None
    noun = re.search(r'how many (?:\w+ )??(\w+)(?= (?:are|does|do|did|in|is|were|can)\b| ?\?|$)', w.text)
    if noun and sum(bool(re.search(rf'\b{n} (?:\w+ )?(?:\w+ )?{noun[1][:-1] if noun[1].endswith("s") else noun[1]}s?\b', w.text)) for n in found) == 1:
        return None   # 5 cats and 3 dogs. How many cats? asks for one group only
    return found if w.right is None or w.right == sum(found) else None


def story(w):
    """(there first, came or went, there at the end) for a story where something happens, or None."""
    found, asked = _numbers(w), re.search(r'how many[^.?!]*', w.text)
    if len(found) != 2 or re.search(_OTHER, w.text) or (asked and re.search(r'\b(?:came|come|joined|flew|swam|ran|went|ate|gave|took|lost|popped|eat|fly|swim|leave|give|take|lose|pop|run|go|at first|before|start)\b', asked[0])):
        return None
    told = re.sub(r'how many[^.?!]*|^[^.?!\d]*:', '', w.text)
    parts = [p for p in re.split(r'[.!?,;]|\band\b|\bthen\b', told) if re.search(r'\d', p)]
    moved = [(p, 1 if re.search(_AWAY, p) and not re.search(_GIVEN, p) else 0) for p in parts if re.search(_AWAY, p) or re.search(_COME, p)]
    if len(parts) != 2 or len(moved) != 1:
        return None
    k = int(re.search(r'\d+', moved[0][0])[0]); first = found[0] + found[1] - k; end = first - k if moved[0][1] else first + k
    return (first, k, end) if end >= 0 and (w.right is None or w.right == end) else None


@rule('answers_with_a_given_number')
def _(w): q = together(w); return bool(q) and w.k in q
@rule('takes_away_to_put_together')
def _(w): q = together(w); return bool(q) and w.k == abs(q[0] - q[1])
@rule('grabs_the_numbers')
def _(w): q = story(w); return bool(q) and q[2] < q[0] and w.k == q[0] + q[1]
@rule('says_the_number_that_moved')
def _(w): q = story(w); return bool(q) and q[1] not in (q[0], q[2]) and w.k == q[1]
