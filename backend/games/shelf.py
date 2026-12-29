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
_DULL = set('the and for with that this from what how many much are was were has have you your who when then than them they will each one two all its into out not but can does did use using find show write solve answer question number numbers problem double doubles day days week mark sign after before more less every there'.split())

# What a page is about, read from the wording of a skill or of a homework question. The first word of each pair is a tag from vocab.json.
# The most telling topics come first: a page about the mean of some decimals is about the mean.
_MATH = [
    ('probability', r'probab|likely|\bchances?\b|sample space|compound event'), ('statistics', r'\bmean\b|median|\bmode\b|quartile|deviation|\bsamples?\b|population|scatter|distribution|variability|outlier|measures? of center|statistical|random'),
    ('pythagorean', r'pythag|hypotenuse'), ('scientific-notation', r'scientific notation|× ?10\^|powers? of (?:ten|10)'), ('systems', r'systems? of|two equations|simultaneous|solve the system'),
    ('transformations', r'reflect|rotat|translat|dilat|transformation|congruen'), ('similarity-scale', r'\bsimilar|scale (?:drawing|factor|model)'), ('volume-surface-area', r'volume|surface area|cubic|unit cubes?'), ('circles', r'circumference|radius|diameter|\bpi\b|π|\bcircles?\b(?! (?:the|all|each|every|any|a|an|one|two|three|your|yes|if)\b)'),
    ('order-of-operations', r'order of operations|parenthes|bracket|grouping symbol|pemdas|\d\s*[+\-−–]\s*\d+\s*[×÷*]\s*\d'), ('exponents-roots', r'exponent|growth factor|(?:doubl|tripl)\w+ (?:every|each)|square root|cube root|\bsquared\b|\bcubed\b|radical|√|\d\^\d|[²³]'), ('irrational-numbers', r'irrational'),
    ('inequalities', r'inequalit|at least|at most'), ('linear-relationships', r'slope|y ?= ?-?\d*x|linear|y-intercept|rate of change'), ('functions', r'\bfunctions?\b|input|output'), ('coordinate-plane', r'coordinate|ordered pair|quadrant|[xy]-axis|plot (?:the |these )?points?|\(-?\d+, ?-?\d+\)'),
    ('percents', r'percent|%|discount|sales tax|\btip\b|markup'), ('proportions', r'proportion'), ('ratios-rates', r'\bratios?\b|unit rate|\brates?\b|\bper\b|for every'), ('negative-numbers', r'negative|integer|opposite|below zero|absolute value|(?:^|[\s(=])[-−]\d'),
    ('equivalent-fractions', r'equivalent fraction|equal fraction|simplif\w+ (?:the )?fraction|lowest terms|simplest form'), ('fractions', r'fraction|numerator|denominator|(?<![\d/])\d{1,2}/\d{1,3}(?![\d/])|\bone.half|\bthirds?\b|\bfourths?\b|quarter of|eighth|a/b|1/b'), ('decimals', r'decimal|tenths?\b|hundredths?\b|(?<!\$)\b\d+\.\d'),
    ('equations', r'equation|solve for|unknown|\b\d*[a-z]\s*[+\-−–]\s*\d+\s*=|=\s*\d*[a-z]\b|\b\d+[a-z]\s*='), ('expressions', r'expression|like terms|distribut\w+ property|coefficient|\b\d*[a-z]\s*[+\-−–]\s*\d*[a-z]\b'), ('angles', r'\bangles?\b|protractor|parallel|perpendicular|\d ?°'), ('symmetry', r'symmetr|matching halves'),
    ('area-perimeter', r'\barea\b|perimeter|square (?:units|feet|inches|meters|centimeters)'), ('money', r'\bcoins?\b|dollars?\b|\bcents?\b|penn(?:y|ies)|nickel|\bdimes?\b|\bquarters\b|¢|\$\s*\d|\bcosts?\b'), ('time', r'\bclock|o.clock|\bminutes?\b|\bhours?\b|elapsed|\ba\.?m\.?\b|\bp\.?m\.?\b|half past|digital time'),
    ('unit-conversion', r'convert|conversion'), ('weight-capacity', r'weigh|\bmass\b|\bgrams?\b|kilogram|\bpounds?\b|\bounces?\b|liters?\b|gallons?\b|capacity|\bpints?\b'), ('length', r'\blength|\blong(?:er|est)?\b|height|\btall|\binch|centimeter|\bruler|measure (?:the |each |an? )?(?:object|line|side)'),
    ('data-graphs', r'graph|\bplot\b|tally|\bdata\b|histogram|pictograph'), ('even-odd', r'\beven\b.{0,20}\bodd|\bodd\b.{0,20}\beven|(?:even|odd) numbers?'), ('rounding-estimating', r'\bround(?:ing|ed)?\b|estimat|nearest (?:ten|hundred|thousand)'), ('factors-multiples', r'factors?\b|multiples?\b|\bprime|composite|divisib'),
    ('place-value', r'place value|tens and ones|hundreds|expanded form|(?<![-\w])digits?\b(?!-)|ten times'), ('shapes', r'\bshapes?\b(?! of (?:the )?data)|polygon|triangle|rectangle|quadrilateral|rhombus|hexagon|attribute|\bcubes?\b|\bcones?\b|cylinder|sphere|prism|pyramid'), ('patterns', r'pattern|sequence of numbers|what comes next|equal (?:differences|factors)|grows? by|(?:doubl|tripl)\w+ (?:every|each)'),
    ('division', r'divi[ds]|quotient|remainder|÷|share[ds]? (?:equally|fairly)|shared|split equally|\d\s+/\s+[\d?_]|\?\s*/'), ('multiplication', r'multipl(?!es?\b)|product|times as|\btimes\b|×|\d\s*x\s*[\d?_]|\barrays?\b|equal groups|\brows of|rows with'),
    ('subtraction', r'subtract|minus|difference|take[ns]? (?:away|from)|\bleft\b|fewer|gave away|[\d?_]\s+[-−–]\s+[\d?_]'), ('addition', r'\badd(?!itional)|\bsums?\b|\bplus\b|altogether|in all|\btotal\b|[\w?_]\s*\+\s*[\d?_]|make(?:s)? 10'),
    ('comparing', r'compar|greater|less than|\bfewer\b|\border (?:the )?(?:numbers|fractions|decimals)|<, ?>'), ('position-words', r'position words?|next to|in front of|beside|(?:above|below) the'), ('sorting', r'\bsort|classif|categor'), ('counting', r'\bcount|how many (?:are there|in the)|number words?'),
    ('word-problems', r'word problem|story problem|real problems?|how many|how much'),
]
_READING = [
    ('phonics-words', r'sounds?\b|syllable|rhym|blend|prefix|suffix|vowel|spell|letters?\b|sight word|decod'), ('vocabulary', r'meaning|synonym|antonym|context clue|vocabular|figurative|idiom'), ('grammar', r'\bnouns?\b|\bverbs?\b|pronoun|adjective|adverb|comma|punctuat|capital|grammar|clause|conjunction|complete sentence'),
    ('text-evidence', r'evidence|key details?|\bquote|infer|support'), ('main-idea', r'main idea|central idea|main topic|summar'), ('story-elements', r'character|setting|\bplot\b|theme|narrator|point of view|\bevents?\b|\bstory\b|retell'), ('writing', r'opinion|paragraph|essay|\bwrite\b|conclusion|transition|\bdraft'),
]
_NUMBERS = [('mixed-numbers', r'\d\s+\d+\s*/\s*\d|mixed number'), ('fractions', r'(?<![\d/])\d{1,2}/\d{1,3}(?![\d/])|fraction'), ('percents', r'%|percent'), ('decimals', r'\d\.\d|decimal'), ('negatives', r'(?:^|[\s(=,])[-−]\d|negative|integer'), ('degrees', r'°|degrees?\b'), ('powers', r'\^|exponent|squared|cubed|[²³]'), ('roots', r'√|root'), ('letters', r'\b\d*[xyn]\s*[=+\-−<>]|variable|solve for')]
_SIZES = [('to-10', 10), ('to-20', 20), ('to-100', 100), ('to-1000', 1000), ('large', 10 ** 12)]
_COURSES = {'algebra 1': 9, 'geometry': 10, 'algebra 2': 11, '9-10': 9, '11-12': 11}
# Words that stand in many limits and on many pages without meaning the same thing.
_VAGUE = set('answer whole over under other two three four five six digit place round length long unit side shape part line picture word story sentence set point table box row piece time group same kind size step left right start end sum total large small each single than real two-digit one-digit three-digit multi-digit two-step'.split())
_LEAD = [24, 10, 7, 5, 4, 3]   # what a page is mostly about counts far more than what it also touches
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


def _stems(words):
    """Boats and boat are one word here."""
    return {word[:-1] if len(word) > 3 and word.endswith('s') and not word.endswith('ss') else word for word in words}


def _level(grade):
    """K is 0, then 1 to 8, and the high school courses and bands above them. None when unknown."""
    grade = str(grade or '')
    if grade in _GRADES:
        return _GRADES.index(grade)
    return _COURSES.get(grade.casefold(), 12 if grade.casefold().startswith('precalculus') else None)


def _near(grade, grades):
    """How many grades away the closest game of this world is."""
    level = _level(grade)
    return min((abs(level - _level(item)) for item in grades if _level(item) is not None), default=0) if level is not None else 0


def read_page(subskill=None, homework=None):
    """The tags a page asks for: topics (most telling first), kinds of number, the largest whole number, and its own words."""
    subskill = subskill or {}
    skill = ' '.join(str(subskill.get(key) or '') for key in ('skill', 'subskill', 'topic', 'ccss_text'))
    page = ' '.join(str(item) for key in ('directions', 'questions') for item in ((homework or {}).get(key) or []))
    narrow = str(subskill.get('subskill') or '')
    table = _READING if str(subskill.get('subject') or '').casefold() not in ('', 'math') else _MATH
    topics = [tag for tag, look in table if re.search(look, f'{narrow} {page}', re.I)]
    topics += [tag for tag, look in table if tag not in topics and re.search(look, skill, re.I)]
    text = f'{narrow} {page}'
    numbers = [tag for tag, look in _NUMBERS if re.search(look, text, re.I)]
    whole = [int(item.replace(',', '')) for item in re.findall(r'(?<![\d.,/])\d{1,3}(?:,\d{3})+|(?<![\d.,/])\d+(?![\d/]*[./]\d)', page) if len(item) < 13]
    largest = max(whole, default=0)
    if largest and not numbers:   # only whole numbers on this page, so their size says which worlds fit
        numbers = [next(tag for tag, top in _SIZES if largest <= top)]
    return {'topics': topics[:6], 'numbers': numbers, 'largest': largest, 'words': _words(page)}


def _fits(want, has):
    """Whether a kind of round takes this kind of number. A world that goes to 1,000 also takes numbers to 20."""
    order = [tag for tag, _ in _SIZES]
    if want in has:
        return True
    return want in order and any(tag in order and order.index(tag) > order.index(want) for tag in has)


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
    says_all = _stems(page['words'])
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
                score += sum(_LEAD[min(want_topics.index(tag), 5)] for tag in hits)
                why.append('topic: ' + ', '.join(hits[:3]))
                if card['topics'][0] not in want_topics:
                    score -= 6   # it touches this topic, but is mostly about something else
            for wish, field, worth in ((models, 'models', 14), (actions, 'actions', 9), (places, 'places', 7), (moods, 'moods', 4)):
                hits = [tag for tag in wish if tag in (card.get(field) or world.get(field) or ())]
                if hits:
                    score, why = score + worth * len(hits), why + [f'{field}: ' + ', '.join(hits)]
            hits = [tag for tag in want_numbers if _fits(tag, card['numbers'])]
            score += 6 * len(hits) - 7 * (len(want_numbers) - len(hits)) + sum(tag in card['numbers'] for tag in hits)
            if not why:
                continue
            # The world's own limits, in words: a page full of quarters does not go to a world that says it has none.
            clash = says_all & (_stems(_words(world['notFor'])) - _stems(_words(f"{world['bestFor']} {card['does']}")) - _VAGUE)
            if clash:
                score, why = score - min(90, 50 + 20 * len(clash)), why + ['its limits rule out: ' + ', '.join(sorted(clash)[:3])]
            apart = _near(grade, card['grades'] or world['grades'])
            score -= 7 * apart if apart > 1 else 2 * apart
            if tone and world['tone'] != tone:
                score -= 12
            score += min(6, 2 * len(_stems(says) & _stems(set(world['words']))))
            score += 5 * card.get('liked', 0)   # between two that fit, the one testers liked more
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


def note(world):
    """The world's own how-to: the comment that lists its round keys and game keys (older worlds keep it in their second comment)."""
    source = (SHELLS / f'{world}.js').read_text(encoding='utf-8')
    notes = re.findall(r'/\*(.*?)\*/', source, re.S)
    return ' '.join(re.sub(r'-{5,}', '', next((item for item in notes if 'Round keys' in item), notes[0] if notes else '')).split())


def card(world, kind=None):
    """What a writer needs to fill one kind of round: its tags, its blanks, its limits, a real round and the world's own opening comment."""
    item = shelf()['worlds'][world]
    kind = kind or next(iter(item['kinds']))
    blank = item['kinds'][kind]
    return {'shell': world, 'kind': kind, 'name': item['name'], 'about': item['oneLine'], 'shows': item['shows'], 'goodFor': item['bestFor'], 'limits': item['notFor'], 'canChange': [key for key, yes in item['swap'].items() if yes],
            'does': blank['does'], 'fill': blank['keys'], 'roundExample': blank.get('sample'), 'gameKeys': item.get('gameKeys', []), 'example': (blank['games'] or item['games'])[0], 'howToFill': note(world),
            'otherRounds': [{'kind': name, 'does': other['does'], 'fill': other['keys']} for name, other in item['kinds'].items() if name != kind][:6]}


def pieces(words='', *, tags=(), limit=12, anywhere=False):
    """Shared pieces and drawn pictures to borrow. pieces('boat sea') or pieces(tags=['pour']).

    `anywhere` keeps only the pieces a game can use without a shell (after `const K = Sidekick.shell.kit, { D, P, fx } = K`).
    """
    want, found = _stems(_words(words)) | _stems({str(tag).casefold() for tag in tags}), []
    for name, item in shelf()['pieces'].items():
        tags_of = {part for tag in item['tags'] for part in (tag, *tag.split('-'))}   # river-pond is found by pond too
        hits = len(want & _stems(tags_of | _words(item['does'])))
        if hits and not (anywhere and item['where'] != 'any game'):
            found.append((-hits, name, {'piece': name, 'does': item['does'], 'call': name + item['args'], **({'spot': item['spot']} if item.get('spot') else {})}))
    for picture, name in shelf()['pictures'].items():
        hits = len(want & _stems(set(name.split())))
        if hits:
            found.append((-hits + 0.5, name, {'picture': picture, 'does': name, 'call': f"D.pic('{picture}', x, y, size)"}))
    return [item for *_, item in sorted(found, key=lambda row: row[:2])[:limit]]


def world_of(code):
    """The world a finished game is played in, or None. Used so the next game for a child is a different one."""
    match = re.search(r"""\bshell\s*:\s*['"]([a-z][a-z0-9_]{0,30})['"]""", code or '')
    return match[1] if match and match[1] in shelf()['worlds'] else None


def collect():
    """Everything shelf.json holds, put together from worlds.json, pieces.json and every game (it reads the games with Node, no browser)."""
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
    liked = json.loads((SHELLS / 'verdicts.json').read_text(encoding='utf-8')) if (SHELLS / 'verdicts.json').is_file() else {}
    for world in out.values():
        for blank in world['kinds'].values():   # from testers: 1 is fabulous, 0 is good, -1 is middling
            votes = [{'FAB': 1, 'GOOD': 0, 'MID': -1}[liked[slug]] for slug in blank['games'] if slug in liked]
            blank['liked'] = round(sum(votes) / len(votes), 2) if votes else 0
    for name, world in out.items():
        world['words'] = sorted(_words(' '.join([world['name'], world['oneLine'], world['bestFor'], *world['heroes'], *world['things'], *world['places'], *world['topics']])))
    shelfware = json.loads((SHELLS / 'pieces.json').read_text(encoding='utf-8'))
    pictures = {}
    for picture in json.loads((SHELLS / 'art.json').read_text(encoding='utf-8')):
        names = [unicodedata.name(char, '').casefold() for char in picture if ord(char) > 0x2000 and char not in '\u200d\ufe0f' and not 0x1F3FB <= ord(char) <= 0x1F3FF]
        if any(names):
            pictures[picture] = re.sub(r'\b(face|with|sign|symbol|black|white|heavy|emoji|component)\b', '', ' '.join(filter(None, names))).replace('  ', ' ').strip()
    data = {'worlds': out, 'games': games, 'pieces': {name: item for group in ('hands', 'draw', 'paint', 'effects') for name, item in shelfware[group].items()}, 'pictures': pictures}
    return data


def build():
    """Writes shelf.json. Run it (python -m backend.games.shelf) after adding or changing a world, a game or a tag."""
    data = collect()
    (SHELLS / 'shelf.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':'), sort_keys=False) + '\n', encoding='utf-8')
    (SHELLS / 'WORLDS.md').write_text(catalog(data), encoding='utf-8')
    shelf.cache_clear()
    return data


def catalog(data):
    """The same shelf for people: every world with what the hands do, what it is good for and its games."""
    skills = {item['subskill_id']: item['subskill'] for item in json.loads((ROOT / 'data' / 'sidekick_skill_map_v2.json').read_text(encoding='utf-8'))}
    worlds = sorted(data['worlds'].items(), key=lambda row: (min((_level(item) for item in row[1]['grades'] if _level(item) is not None), default=99), row[1]['name']))
    out = ['# The game worlds', '', f"{len(worlds)} worlds, {len(data['games'])} games. Written by `python -m backend.games.shelf` from `worlds.json` and the games; do not edit by hand. `TAGS.md` says how the tags work.", '']
    for name, world in worlds:
        out += [f"## {world['name']} (`{name}`), " + ('grade ' if len(world['grades']) == 1 else 'grades ') + ', '.join(world['grades']), '', world['oneLine'], '',
                f"- What it shows: {world['shows']}", f"- Good for: {world['bestFor']}. Not for: {world['notFor']}.", f"- Hands: {', '.join(world['actions'])}. The math as: {', '.join(world['models'])}.",
                f"- Rounds: " + ' '.join(f"`{kind}` {blank['does']}" for kind, blank in world['kinds'].items())]
        out += [f"- Game: {data['games'][slug]['title']}: {skills.get(data['games'][slug]['skill'], '')} (`{data['games'][slug]['skill']}`)" for slug in world['games']] + ['']
    return '\n'.join(out)


def kind_of(kinds, item):
    """Which kind of round this is: what `kind` (or `mode`, `type`, `job`) says, else the first listed kind whose own key the round has, else a value that names one."""
    for key in ('kind', 'mode', 'type', 'job'):
        if isinstance(item.get(key), str) and item[key] in kinds:
            return item[key]
    values = [value for value in item.values() if isinstance(value, str)]
    return next((kind for kind in kinds if kind in item), None) or next((kind for kind in kinds if kind in values), None) or ('only' if 'only' in kinds else next(iter(kinds)))


if __name__ == '__main__':
    made = build()
    print(len(made['worlds']), 'worlds,', sum(len(item['kinds']) for item in made['worlds'].values()), 'kinds of round,', len(made['games']), 'games,', len(made['pieces']), 'pieces,', len(made['pictures']), 'pictures')
