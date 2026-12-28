"""The shelf: finds a game world, a kind of round, a finished game or a drawn piece by its tags.

A child uploads a page, the app knows the skill and the wording of the questions, and a game has to be ready soon after.
Nothing is built from zero then: `find` ranks the worlds that already teach this, `card` says which blanks one kind of round
has and shows a real round to start from, and `pieces` finds a drawing, a sound or a way to touch things for a new world.

The tags live beside the shells: `worlds.json` (written by people), `pieces.json`, `vocab.json` (the only words allowed) and
`shelf.json`, which `python -m backend.games.shelf` puts together from those and from every game in data/games/shells.
"""
import json
import re
from functools import lru_cache

from .frame import KIT_DIR, ROOT

SHELLS = KIT_DIR / 'shells'
GAMES = ROOT / 'data' / 'games' / 'shells'
_WORD = re.compile(r"[a-z][a-z'-]{2,}")
_DULL = set('the and for with that this from what how many much are was were has have you your who when then than them they will each one two all its into out not but can does did use using find show write solve answer question number numbers problem'.split())

# What a page is about, read from the wording of a skill or of a homework question. The first word of each pair is a tag from vocab.json.
_TOPICS = [
    ('equivalent-fractions', r'equivalent fraction|simplif\w+ (?:the )?fraction|lowest terms|simplest form'), ('fractions', r'fraction|numerator|denominator|\d\s*/\s*\d|\bhal(?:f|ves)\b|third|fourth|quarter of|eighth'),
    ('percents', r'percent|%|discount|sales tax|\btip\b|markup'), ('decimals', r'decimal|tenth|hundredth|\d\.\d'), ('proportions', r'proportion'), ('ratios-rates', r'\bratio|unit rate|\brates?\b|\bper\b|for every'),
    ('negative-numbers', r'negative|integer|opposite|below zero|absolute value'), ('order-of-operations', r'order of operations|parenthes|bracket|grouping symbol|pemdas'), ('scientific-notation', r'scientific notation|powers? of (?:ten|10)'),
    ('exponents-roots', r'exponent|square root|cube root|\bsquared\b|\bcubed\b|radical'), ('irrational-numbers', r'irrational'), ('systems', r'system of|two equations|simultaneous'), ('inequalities', r'inequalit|at least|at most|less than or equal'),
    ('linear-relationships', r'slope|y ?= ?mx|linear|intercept'), ('functions', r'function|input|output'), ('equations', r'equation|solve for|unknown'), ('expressions', r'expression|like terms|distribut|variable|coefficient'),
    ('pythagorean', r'pythag|hypotenuse|right triangle'), ('transformations', r'reflect|rotat|translat|dilat|transformation|congruen'), ('similarity-scale', r'similar|scale (?:drawing|factor|model)'), ('volume-surface-area', r'volume|surface area|cubic|prism|cylinder|cone|sphere'),
    ('circles', r'circle|circumference|radius|diameter|\bpi\b'), ('area-perimeter', r'\barea\b|perimeter|square (?:units|feet|inches|meters|centimeters)'), ('angles', r'angle|protractor|degree|parallel|perpendicular'), ('symmetry', r'symmetr'),
    ('shapes', r'shape|polygon|triangle|rectangle|quadrilateral|rhombus|hexagon|attribute'), ('probability', r'probab|likely|chance|random'), ('statistics', r'\bmean\b|median|\bmode\b|range|quartile|deviation|sample|population'),
    ('data-graphs', r'graph|\bplot\b|table|tally|data|histogram'), ('money', r'coin|dollar|cents?\b|penn|nickel|dime|\$\s*\d'), ('time', r'clock|o.clock|minute|hour|elapsed|a\.m\.|p\.m\.'), ('unit-conversion', r'convert|conversion'),
    ('weight-capacity', r'weigh|mass|gram|pound|ounce|liter|gallon|capacity'), ('length', r'length|\blong(?:er|est)?\b|height|\btall|inch|centimeter|ruler|measure'), ('rounding-estimating', r'round(?:ing|ed)?\b|estimat'), ('factors-multiples', r'factor|multiple|prime|composite|divisib'),
    ('place-value', r'place value|tens and ones|hundreds|expanded form|digit'), ('division', r'divi[ds]|quotient|remainder|÷|share equally|split equally'), ('multiplication', r'multipl|product|times as|×|array|equal groups'),
    ('subtraction', r'subtract|minus|difference|take away|how many (?:are )?left|fewer'), ('addition', r'\badd|\bsum\b|plus|altogether|in all|total'), ('patterns', r'pattern|sequence'), ('comparing', r'compar|greater|less than|order (?:the )?(?:numbers|fractions|decimals)'), ('counting', r'count'),
    ('word-problems', r'word problem|story|how many|how much'),
]
_NUMBERS = [('mixed-numbers', r'\d\s+\d+\s*/\s*\d|mixed number'), ('fractions', r'\d\s*/\s*\d|fraction'), ('percents', r'%|percent'), ('decimals', r'\d\.\d|decimal'), ('negatives', r'(?:^|[\s(=])[-−]\s?\d|negative|integer'), ('powers', r'\^|exponent|squared|cubed|[²³]'), ('roots', r'√|root'), ('letters', r'\b\d*[xyn]\s*[=+\-−<>]|variable|solve for')]
_GRADES = ['K', '1', '2', '3', '4', '5', '6', '7', '8']


@lru_cache(maxsize=1)
def shelf():
    """Everything on the shelf: {'worlds', 'games', 'pieces', 'pictures'}."""
    return json.loads((SHELLS / 'shelf.json').read_text(encoding='utf-8'))


@lru_cache(maxsize=1)
def vocab():
    return json.loads((SHELLS / 'vocab.json').read_text(encoding='utf-8'))


def _words(text):
    return {word for word in _WORD.findall(str(text).casefold()) if word not in _DULL}


def _near(grade, grades):
    """How many grades away the closest game of this world is."""
    if str(grade) not in _GRADES or not grades:
        return 0
    return min(abs(_GRADES.index(str(grade)) - _GRADES.index(item)) for item in grades if item in _GRADES)


def read_page(subskill=None, homework=None):
    """The tags a page asks for: topics (most telling first), kinds of number, the largest whole number, and its own words."""
    subskill = subskill or {}
    skill = ' '.join(str(subskill.get(key) or '') for key in ('skill', 'subskill', 'topic', 'ccss_text'))
    page = ' '.join(str(item) for key in ('directions', 'questions') for item in ((homework or {}).get(key) or []))
    narrow = str(subskill.get('subskill') or '')
    topics = [tag for tag, look in _TOPICS if re.search(look, f'{narrow} {page}', re.I)]
    topics += [tag for tag, look in _TOPICS if tag not in topics and re.search(look, skill, re.I)]
    text = f'{narrow} {page}'
    numbers = [tag for tag, look in _NUMBERS if re.search(look, text, re.I)]
    whole = [int(item.replace(',', '')) for item in re.findall(r'(?<![\d.,/])\d{1,3}(?:,\d{3})+|(?<![\d.,/])\d+(?![\d/]*[./]\d)', page) if len(item) < 13]
    return {'topics': topics[:6], 'numbers': numbers, 'largest': max(whole, default=0), 'words': _words(page)}


def find(subskill=None, homework=None, *, topics=(), actions=(), models=(), numbers=(), places=(), moods=(), grade=None, tone=None, words='', avoid=(), limit=5):
    """The kinds of round that fit best, ranked. Every filter is a wish, not a wall, except `avoid` (worlds the child just played).

    find(subskill)                                             worlds for a skill of the map, the exact skill first
    find(subskill, homework)                                   the same, leaning toward the wording and the numbers of the page
    find(topics=['fractions'], models=['number-line'], grade=5)      by tags alone
    """
    subskill = subskill or {}
    target, standard = str(subskill.get('subskill_id') or ''), ''
    if target:
        standard = target.rsplit('-', 1)[0]
        grade = grade if grade is not None else subskill.get('grade')
    page = read_page(subskill, homework)
    want_topics = list(topics) or page['topics']
    want_numbers = list(numbers) or page['numbers']
    says = _words(words) | page['words']
    everything, found = shelf(), []
    for name, world in everything['worlds'].items():
        if name in avoid:
            continue
        for kind, card in world['kinds'].items():
            score, why = 0.0, []
            if target and target in card['skills']:
                score, why = score + 100, why + ['made for this skill']
            elif standard and any(item.rsplit('-', 1)[0] == standard for item in card['skills']):
                score, why = score + 55, why + ['same standard']
            hits = [tag for tag in want_topics if tag in card['topics']]
            if hits:
                score += sum(14 - 2 * min(want_topics.index(tag), 5) for tag in hits)
                why.append('topic: ' + ', '.join(hits[:3]))
            for wish, field, worth in ((models, 'models', 14), (actions, 'actions', 9), (places, 'places', 7), (moods, 'moods', 4)):
                hits = [tag for tag in wish if tag in (card.get(field) or world.get(field) or ())]
                if hits:
                    score, why = score + worth * len(hits), why + [f'{field}: ' + ', '.join(hits)]
            hits = [tag for tag in want_numbers if tag in card['numbers']]
            score += 6 * len(hits) - 7 * (len(want_numbers) - len(hits))
            if not why:
                continue
            apart = _near(grade, card['grades'] or world['grades'])
            score -= 7 * apart if apart > 1 else 2 * apart
            if tone and world['tone'] != tone:
                score -= 12
            score += min(6, 2 * len(says & set(world['words'])))
            score += {'FAB': 6, 'MID': -12}.get(world.get('verdict'), 0)
            if score > 0:
                found.append({'world': name, 'kind': kind, 'score': round(score, 1), 'why': why})
    found.sort(key=lambda item: (-item['score'], item['world'], item['kind']))
    best, seen = [], set()
    for item in found:   # one kind of round for each world, so the choice is a choice of worlds
        if item['world'] not in seen:
            seen.add(item['world'])
            best.append(item)
        if len(best) >= limit:
            break
    return best


def card(world, kind=None):
    """What a writer needs to fill one kind of round: its tags, its blanks, its limits, a real round and the world's own opening comment."""
    item = shelf()['worlds'][world]
    kind = kind or next(iter(item['kinds']))
    blank = item['kinds'][kind]
    source = (SHELLS / f'{world}.js').read_text(encoding='utf-8')
    note = source[source.find('/*') + 2:source.find('*/')] if source.startswith('/*') else ''
    return {'shell': world, 'kind': kind, 'name': item['name'], 'about': item['oneLine'], 'shows': item['shows'], 'goodFor': item['bestFor'], 'limits': item['notFor'], 'canChange': [key for key, yes in item['swap'].items() if yes],
            'does': blank['does'], 'fill': blank['keys'], 'roundExample': blank.get('sample'), 'gameKeys': item.get('gameKeys', []), 'example': (blank['games'] or item['games'])[0], 'howToFill': ' '.join(note.split())}


def pieces(words='', *, tags=(), limit=12):
    """Shared pieces and drawn pictures to borrow. pieces('boat sea') or pieces(tags=['pour'])."""
    want, found = _words(words) | {str(tag).casefold() for tag in tags}, []
    for name, item in shelf()['pieces'].items():
        hits = len(want & (set(item['tags']) | _words(item['does'])))
        if hits:
            found.append((-hits, name, {'piece': name, 'does': item['does'], 'call': name + item['args']}))
    for picture, name in shelf()['pictures'].items():
        hits = len(want & set(name.split()))
        if hits:
            found.append((-hits + 0.5, name, {'picture': picture, 'does': name, 'call': f"D.pic('{picture}', x, y, size)"}))
    return [item for *_, item in sorted(found, key=lambda row: row[:2])[:limit]]


def build():
    """Puts shelf.json together from worlds.json, pieces.json and every game. Run it after adding a world or a game."""
    import subprocess
    import unicodedata
    skills = {item['subskill_id']: item for item in json.loads((ROOT / 'data' / 'sidekick_skill_map_v2.json').read_text(encoding='utf-8'))}
    worlds = json.loads((SHELLS / 'worlds.json').read_text(encoding='utf-8'))
    specs = json.loads(subprocess.run(['node', str(ROOT / 'scripts' / 'game-specs.mjs')], capture_output=True, text=True, check=True, cwd=ROOT).stdout)
    out, games = {}, {}
    for name, world in sorted(worlds.items()):
        kinds = {key: {**value, 'skills': [], 'grades': [], 'games': [], 'sample': None} for key, value in world['kinds'].items()}
        out[name] = {**{key: value for key, value in world.items() if key != 'kinds'}, 'kinds': kinds, 'grades': [], 'skills': [], 'games': [], 'gameKeys': []}
    for slug, spec in sorted(specs.items()):
        meta = json.loads((GAMES / slug / 'meta.json').read_text(encoding='utf-8'))
        world, skill = out[meta['shell']], meta['subskillId']
        grade, used = str(skills.get(skill, {}).get('grade') or ''), []
        for one in spec.get('rounds') or []:
            for item in one.get('alt') or [one]:
                kind = kind_of(world['kinds'], item)
                if kind not in used:
                    used.append(kind)
                if world['kinds'][kind]['sample'] is None:
                    world['kinds'][kind]['sample'] = item
        for place in [world, *[world['kinds'][kind] for kind in used]]:
            for key, value in (('skills', skill), ('grades', grade), ('games', slug)):
                if value and value not in place[key]:
                    place[key].append(value)
            place['grades'].sort(key=lambda item: _GRADES.index(item) if item in _GRADES else 99)
        world['gameKeys'] = sorted(set(world['gameKeys']) | (set(spec) - {'shell', 'rounds', 'title', 'emoji', 'premise', 'outro'}))
        games[slug] = {'world': meta['shell'], 'skill': skill, 'grade': grade, 'title': meta['title'], 'kinds': used, 'slip': str(spec.get('tag') or ''), 'rounds': len(spec.get('rounds') or [])}
    for name, world in out.items():
        world['words'] = sorted(_words(' '.join([world['name'], world['oneLine'], world['bestFor'], *world['heroes'], *world['things'], *world['places'], *world['topics']])))
    shelfware = json.loads((SHELLS / 'pieces.json').read_text(encoding='utf-8'))
    pictures = {}
    for picture in json.loads((SHELLS / 'art.json').read_text(encoding='utf-8')):
        names = [unicodedata.name(char, '').casefold() for char in picture if ord(char) > 0x2000 and char not in '\u200d\ufe0f' and not 0x1F3FB <= ord(char) <= 0x1F3FF]
        if any(names):
            pictures[picture] = re.sub(r'\b(face|with|sign|symbol|black|white|heavy|emoji|component)\b', '', ' '.join(filter(None, names))).replace('  ', ' ').strip()
    data = {'worlds': out, 'games': games, 'pieces': {name: item for group in ('hands', 'draw', 'paint', 'effects') for name, item in shelfware[group].items()}, 'pictures': pictures}
    (SHELLS / 'shelf.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':'), sort_keys=False) + '\n', encoding='utf-8')
    shelf.cache_clear()
    return data


def kind_of(kinds, item):
    """Which kind of round this is: the value of the key that chooses it (`kind`, `mode`, `run` ...), or that key itself."""
    for key in ('kind', 'mode', 'type', *item):
        if isinstance(item.get(key), str) and item[key] in kinds:
            return item[key]
    for key in item:
        if key in kinds:
            return key
    return 'only' if 'only' in kinds else next(iter(kinds))


if __name__ == '__main__':
    made = build()
    print(len(made['worlds']), 'worlds,', sum(len(item['kinds']) for item in made['worlds'].values()), 'kinds of round,', len(made['games']), 'games,', len(made['pieces']), 'pieces,', len(made['pictures']), 'pictures')
