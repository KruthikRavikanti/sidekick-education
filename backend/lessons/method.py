"""Which way to teach a problem: the class's own way when the page shows it, else the usual way for the skill.

Two children can have the same problem and need different lessons. "3/7 × 1/5 + 2/7 × 1/5" can be worked out by multiplying twice and
adding, or by pulling out the × 1/5 that both parts share. A lesson that teaches the way the class did not use feels like it has
nothing to do with the homework. So the way is looked for in this order (issue #182):

    1. a method named in the directions ("use the distributive property"), or a solved example on the page
    2. boxes, blanks or pictures printed with the problem that lay out the steps
    3. the child's own written steps, when that way works
    4. nothing found: the most common way for the skill

Class notes need no step of their own: a photo of them sent with the homework is read like any other page, and the example worked out
on it is found in step 1. What was found and where is kept with the lesson. Only 1 and 2 let a lesson say "your class".

The ways themselves are the cards in engine/methods/book.json: the steps as a child writes them on paper, a worked example, why it
works, the usual slips and what to say. Code finds a method that is named in words. Whether a solved example, printed boxes or the
child's steps follow a way is judged in the answer key call (prompts/key.md), which reads the page's words anyway, and is only taken
when what it points at is really there.
"""
import json
import re
from functools import lru_cache
from pathlib import Path

BOOK = Path(__file__).resolve().parent / 'engine' / 'methods' / 'book.json'
CLASS_WAYS = ('directions', 'example', 'layout')   # the page itself shows how the class does it
SOURCES = CLASS_WAYS + ('child_steps', 'usual')

# What a worksheet calls a method, and the cards it can mean. The first one that fits the skill is used.
NAMED = [
    (r'distributive property|factor(?:ing)?\s+(?:it\s+)?out|pull(?:ing)?\s+out', ['pull-out-same', 'share-the-multiplier', 'fact-from-fact', 'factor-it']),
    (r'area model|box method|window (?:box|method)|(?:rectangle|rectangular) model', ['box-method', 'multiply-fractions', 'multiply-decimals', 'share-the-multiplier']),
    (r'partial products?', ['partial-products', 'box-method']),
    (r'partial quotients?|big (?:7|seven)|chunking', ['partial-quotients']),
    (r'long division', ['long-division', 'divide-decimals']),
    (r'standard algorithm|stack(?:ing|ed)?\b|column (?:method|addition|subtraction)', ['column-add', 'column-subtract', 'stack-times', 'long-division', 'line-up-points', 'multiply-decimals', 'divide-decimals']),
    (r'double number lines?', ['ratio-table', 'unit-rate']),
    (r'(?:open |empty )?number lines?', ['jump-line', 'move-on-the-line', 'add-up', 'fraction-line', 'time-jumps', 'round-between', 'inequality', 'less-than-zero']),
    (r'tape diagrams?|strip diagrams?|bar (?:models?|diagrams?)', ['bar-model', 'ratio-bars', 'times-as-many', 'fraction-of-a-number', 'story-plan']),
    (r'number bonds?|part.part.whole', ['number-bond']),
    (r'mak(?:e|ing) (?:a )?(?:ten|10)|ten frames?', ['make-ten']),
    (r'(?:near )?doubles(?: plus one)?', ['doubles']),
    (r'compensation|friendly numbers?|round and adjust', ['compensate']),
    (r'(?:count|counting|add|adding) up', ['add-up', 'count-on']),
    (r'expanded form|break(?:ing)? (?:it |them )?apart|split strategy|decompos(?:e|ing|ition)', ['add-tens-ones', 'fact-from-fact', 'partial-products', 'cut-into-rectangles']),
    (r'arrays?', ['rows-columns', 'equal-groups', 'area-rows']),
    (r'equal groups', ['equal-groups', 'share-or-group']),
    (r'common denominators?|like denominators?|\bLCD\b', ['add-different-bottoms', 'same-size-divide', 'compare-fractions']),
    (r'reciprocals?|keep,? change,? flip|\bKCF\b|invert and multiply', ['flip-and-multiply']),
    (r'keep,? change,? change|add(?:ing)? the opposite', ['add-the-opposite']),
    (r'improper fractions?', ['change-to-top-heavy']),
    (r'zero pairs?|(?:integer )?counters', ['move-on-the-line']),
    (r'order of operations|[PG]EMDAS|BODMAS', ['order-of-operations']),
    (r'ratio tables?|tables? of equivalent ratios', ['ratio-table']),
    (r'unit rates?', ['unit-rate']),
    (r'cross.?multipl(?:y|ication|ying)|proportions?', ['solve-proportion']),
    (r'substitution|elimination', ['systems']),
    (r'benchmark(?: fractions?| percents?)?', ['compare-fractions', 'percent-bar']),
    (r'inverse operations?', ['undo-it', 'check-other-way', 'two-step-equation']),
]
# A method is only named when the page tells the child to use it. "The number line below" is a picture, not a method.
_USE = r'\b(?:us(?:e|ing)|with|by|draw(?:ing)?|mak(?:e|ing)|show|creat(?:e|ing)|complet(?:e|ing)|try|apply(?:ing)?)\b[^.?!;:]{0,40}?'
_UNKNOWN = re.compile(r'\b(?:use|using|with|by|draw|try)\s+(?:the|a|an)\s+((?:[a-z]+[ -]){1,3}(?:method|strategy|model|algorithm|property))\b', re.I)


@lru_cache(maxsize=1)
def _book():
    data = json.loads(BOOK.read_text(encoding='utf-8'))
    return {card['id']: card for card in data['cards']}, data['by_skill']


def card(way_id):
    return _book()[0].get(way_id)


def ways_for(skill_id):
    """The cards for one skill, the usual way first. Empty for a skill the book does not cover (reading, high school)."""
    cards, by_skill = _book()
    entry = by_skill.get(skill_id or '')
    return [way for way in [entry['usual'], *entry['others']] if way in cards] if entry else []


def _grade_of(skill_id):
    found = re.match(r'(K|\d+)\.', skill_id or '')
    return found[1] if found else ''


def named(texts, skill_id, problem=''):
    """A method the page tells the child to use: (card id or '', its name on the page, the line it is in), or None."""
    cards, own = _book()[0], ways_for(skill_id)
    for text in texts:
        line = ' '.join(str(text or '').split())
        for pattern, ids in NAMED:
            found = re.search(_USE + rf'(?<![a-z])({pattern})(?![a-z])', line, re.I)
            if not found:
                continue
            if 'pull-out-same' in ids:   # the distributive property goes both ways: which one depends on how the problem is written
                shared = re.search(r'[×x*·]\s*\S+\s*[+−-]\s*\S+\s*[×x*·]', problem)
                ids = ids if shared else ['share-the-multiplier', *[i for i in ids if i not in ('pull-out-same', 'share-the-multiplier')], 'pull-out-same']
            fits = [way for way in ids if way in own] or [way for way in ids if way in cards and _grade_of(skill_id) in cards[way]['grades']]
            return (fits[0] if fits else '', found[1], line[:300])
        found = _UNKNOWN.search(line)
        if found:
            return ('', found[1], line[:300])
    return None


def offered(item):
    """What the answer key call is told about the ways this problem could be taught: an id, a name, what it looks like on a page, and its steps."""
    cards = _book()[0]
    return [{'id': way, 'name': cards[way]['name'], 'on_a_page': cards[way]['on_the_page'], 'steps': [step['do'] for step in cards[way]['steps']]} for way in ways_for(item.get('subskill_id'))]


def _as_way(way_id, source, *, name='', on_page=''):
    found = card(way_id)
    out = {'id': way_id if found else '', 'name': found['name'] if found else name, 'from': source, 'class_way': source in CLASS_WAYS}
    if source in CLASS_WAYS:
        out['page_calls_it'] = name or (found['on_the_page'][0] if found else '')
        out['on_the_page'] = on_page[:900]
    if found and found.get('trick'):
        out['trick'] = found['trick']   # a trick that is true in general, where a short one easily isn't
    if found:
        out.update(steps=found['steps'], worked_example=found['example'], why=found['why'], child_does=found['kid_does'], leads='written work' if found['main'] == 'written work' else 'picture',
                   board=found['picture_note'], slips=found['slips'], simpler_first=found['simpler_first'])
    return out


def settle(item):
    """The way to teach this problem, for the writer's brief, or None when the book has nothing for the skill and the page shows nothing.

    `item` is one problem from findings.py: its words, directions (`context`), solved example (`example`), the child's steps, and what
    the answer key call made of them (`way`, `way_from`)."""
    own = ways_for(item.get('subskill_id'))
    directions = [str(text) for text in item.get('context') or []]
    told = named([*directions, item.get('problem') or ''], item.get('subskill_id'), item.get('problem') or '')
    if told:
        return _as_way(told[0], 'directions', name=told[1], on_page=told[2])
    way, source = str(item.get('way') or ''), str(item.get('way_from') or '')
    there = {'example': item.get('example'), 'directions': directions, 'layout': item.get('problem'), 'child_steps': item.get('kid_work')}.get(source)
    if there and source == 'example' and way == 'other':
        return _as_way('', 'example', name='the way the example on the page does it', on_page=str(item['example']))
    if there and way in own:
        shown = str(item['example']) if source == 'example' else ' '.join(directions) if source == 'directions' else str(item.get('problem') or '') if source == 'layout' else ''
        return _as_way(way, source, on_page=shown)
    return _as_way(own[0], 'usual') if own else None


def pieces(way):
    """The kit pieces a card names, for the front of the brief's list."""
    found = card((way or {}).get('id') or '')
    return list(found['pieces']) if found else []


def another(way_id, skill_id):
    """A different way to get the same answer, or None: only ever shown after the class's own way, when the child asks (another.py)."""
    found = card(way_id)
    other = next((way for way in [*(found['other_ways'] if found else []), *ways_for(skill_id)] if way != way_id and card(way)), None)
    return _as_way(other, 'usual') if other else None


def kept(way):
    """What is stored with the lesson: which way was taught and where it was found."""
    return {'id': way['id'], 'name': way['name'], 'from': way['from']} if way else None
