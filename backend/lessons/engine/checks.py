"""The checks a lesson script must pass before it is voiced, played or shown. Plain code, no model.

    normalise(script)   any accepted way of writing a script -> the one form the player plays
    validate(lesson)    -> (errors, warnings): every fact re-worked with exact arithmetic, every spoken number
                        backed by a fact, the problem or the board, only real pieces and real actions, word rules,
                        sentence length, room on the board, at least two kid turns
    check_fact(text)    True, False, or why it could not be read

The script is the only part a writer (a person or a model) produces.
"""
import json, re
from fractions import Fraction
from math import gcd, prod

from .kit.catalog import CATALOG, ROOM
from .say import aloud, with_fractions

PIECES, TURNS, RULES = CATALOG['pieces'], CATALOG['turns'], CATALOG['rules']
BOARD_OPS = set(CATALOG['board']['ops'])
SAY_FIELDS = ('hint', 'not_yet', 'after')

# ---------------------------------------------------------------- words and numbers
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = {w: (i + 2) * 10 for i, w in enumerate('twenty thirty forty fifty sixty seventy eighty ninety'.split())}
WORDNUM = {w: i for i, w in enumerate(ONES)}

# A banned word that is also a position word ("behind the box") may be said in that sense only: followed by the thing
# it is behind. "You are behind" and every other use stay banned.
PLACE_WORD = {'behind': r'(?!\s+(?:the|a|an|it|him|her|them|that|this|me|you|us)\b)'}

# A whole number written with comma groups, like 52,807 or 1,000,000: one number, not 52 and 807.
GROUPED = re.compile(r'(?<![\d.,])\d{1,3}(?:,\d{3})+(?![\d,]|\.\d)')
def ungroup(text): return GROUPED.sub(lambda m: m.group().replace(',', ''), text)

def spoken_numbers(text):
    """Whole numbers named in a sentence, from digits or words ('forty-seven', 'one hundred six', 'three thirty-fifths').
    'one ten' is two numbers, not eleven."""
    out, cur, last = [], None, None
    def push():
        nonlocal cur, last
        if cur is not None: out.append(cur)
        cur, last = None, None
    for w in re.findall(r"[a-z]+|\d+", ungroup(with_fractions(text)).replace('-', ' ')):
        if w.isdigit(): push(); out.append(int(w))
        elif w in TENS:
            if last == 'hundred': cur += TENS[w]
            else: push(); cur = TENS[w]
            last = 'tens'
        elif w in WORDNUM:
            v = WORDNUM[w]
            if last == 'hundred' or (last == 'tens' and 0 < v < 10): cur += v
            else: push(); cur = v
            last = 'ones' if v < 10 else 'teen'
        elif w == 'hundred' and last == 'ones': cur *= 100; last = 'hundred'
        elif w == 'and' and last == 'hundred': pass
        else: push()
    push()
    return out

def split_sentences(text):
    parts, out, carry = re.split(r'(?<=[.!?])\s+', text.strip()), [], ''
    for i, p in enumerate(parts):
        p = (carry + ' ' + p).strip() if carry else p; carry = ''
        if len(p.split()) <= 2 and i < len(parts) - 1: carry = p
        else: out.append(p)
    if carry: out.append(carry)
    return out

MIXED = re.compile(r'(?<![\d./])(\d+) +(\d+)/(\d+)(?![\d./])')   # a mixed number written "2 3/4": a whole number, a space, a fraction
FRACTION = re.compile(r'(?<![\d./])(\d+)/(\d+)(?![\d./])')   # a fraction written "1/2", with no spaces round the slash

def round_half_up(x, places):
    """A Fraction rounded to this many decimal places the way school teaches it (5 goes up), as a Fraction."""
    q = Fraction(10) ** places; n = abs(x) * q
    r = Fraction(int(n + Fraction(1, 2)), 1) / q
    return r if x >= 0 else -r

_PERCENT_OF = re.compile(r'(\d+(?:\.\d+)?)\s*%\s+of\s+(?=[\d(])')
_FRACTION_OF = re.compile(r'(?<![\d./])(\d+/\d+)\s+of\s+(?=[\d(])')

def check_fact(fact):
    """True, False, or a string saying why it could not be read. Exact arithmetic only.
    Mixed numbers may be written the way a child writes them ("1 3/5 + 1 1/4 = 2 17/20"); write a division
    with ÷ or with spaces round the slash ("8 / 5"). A chain is allowed ("5/8 < 7/10 < 13/12"): every link must hold.
    A rounded answer is written with ≈: "37 × 0.4 ÷ 8 ≈ 1.9" holds when the left side, rounded to as many
    decimal places as the number on the right shows, is that number. Nothing looser than that."""
    # "25% of 80 = 20", "10% + 15% = 25%" and "1/4 of 80 = 20" are number sentences too.
    s = re.sub(r'(\d+(?:\.\d+)?)\s*%', r'(\1/100)', _FRACTION_OF.sub(r'(\1) × ', _PERCENT_OF.sub(r'(\1/100) × ', ungroup(fact))))
    s = s.replace('−', '-').replace('×', '*').replace('÷', ' / ').replace('≠', '!=').replace('≤', '<=').replace('≥', '>=')
    if not re.fullmatch(r"[0-9+\-*/(). <>=!≈]+", s): return 'not plain arithmetic'
    s = re.sub(r'(?<=[\d)])(?=\()', '*', s)   # 2(3 + 4) is 2 × (3 + 4)
    # A fraction is one number: dividing by 1/2 is not dividing by 1 and then by 2.
    s = FRACTION.sub(r'(\1/\2)', MIXED.sub(r'(\1+\2/\3)', s))
    m = re.split(r'(<=|>=|!=|=|<|>|≈)', s)
    if len(m) < 3 or len(m) % 2 == 0 or not all(x.strip() for x in m[::2]): return 'needs two sides joined by one of = < > <= >= != ≈'
    if '≈' in m[1::2] and (len(m) != 3 or not re.fullmatch(r'\s*-?\d+(\.\d+)?\s*', m[2])): return 'a rounded fact must end in one plain number, like "... ≈ 1.9"'
    try:
        vals = [eval(re.sub(r'\d+(?:\.\d+)?', lambda n: f'F("{n.group()}")', side), {'__builtins__': {}, 'F': Fraction}) for side in m[::2]]
    except Exception as e:
        return f'could not work it out ({type(e).__name__})'
    if m[1] == '≈': return round_half_up(vals[0], len(m[2].strip().partition('.')[2])) == vals[1]
    return all({'=': a == b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b, '!=': a != b}[op] for a, op, b in zip(vals, m[1::2], vals[1:]))

# ---------------------------------------------------------------- normalise
def norm_say(say):
    """Any accepted way of writing speech -> {'who', 's': [{'t', 'do'}]}"""
    who, items = 'o', say
    if isinstance(say, dict): who, items = say.get('who', 'o'), say.get('s', say.get('t', ''))
    if isinstance(items, str): items = [items]
    out = []
    for it in items:
        if isinstance(it, str): out += [{'t': t, 'do': []} for t in split_sentences(it)]
        else: out.append({'t': it['t'].strip(), 'do': it.get('do', [])})
    return {'who': who, 's': out}

def normalise(script):
    L, clips, n = json.loads(json.dumps(script)), {}, [0]
    def clip(say):
        n[0] += 1; cid = f'c{n[0]:02d}'; clips[cid] = norm_say(say); return cid
    for part in L['parts']:
        for st in part['steps']:
            if 'say' in st: st['say'] = clip(st['say'])
            if 'turn' in st:
                t = st['turn']
                for f in SAY_FIELDS:
                    if t.get(f): t[f] = clip(t[f])
                if t.get('reply'): t['reply'] = {k: clip(v) for k, v in t['reply'].items()}
                for o in t.get('options') or []:
                    if o.get('hear'): o['hear'] = clip(o['hear'])
    clips['idle'] = norm_say("Take your time. I'll wait.")
    L['clips'] = clips
    return L

# ---------------------------------------------------------------- checks
def validate(L):
    errs, warns, ids, supported = [], [], {}, set()
    def nums_in(o):
        if isinstance(o, bool): return
        if isinstance(o, (int, float)): supported.add(int(o))
        elif isinstance(o, str): supported.update(int(x) for x in re.findall(r'\d+', o) + re.findall(r'\d+', ungroup(o)))
        elif isinstance(o, dict): [nums_in(v) for v in o.values()]
        elif isinstance(o, list): [nums_in(v) for v in o]
    def action(a, where):
        nums_in({k: v for k, v in a.items() if k not in ('when',)})
        op = a.get('op')
        if op == 'put':
            p = PIECES.get(a.get('piece'))
            if not p: return errs.append(f'{where}: there is no piece called "{a.get("piece")}"')
            if p['status'] != 'ready': return errs.append(f'{where}: the piece "{a["piece"]}" is planned, not built')
            if not a.get('id') or a['id'] in ids: return errs.append(f'{where}: piece id missing or used twice ("{a.get("id")}")')
            if a.get('at', 'right') not in CATALOG['board']['zones']: errs.append(f'{where}: no zone called "{a.get("at")}"')
            elif ROOM.get(a['piece'], {}).get(a.get('at', 'right')) is False: errs.append(f'{where}: "{a["piece"]}" is too wide for the {a.get("at", "right")} zone, so its words would be too small to read; put it at ' + ' or '.join(z for z in ('right', 'full') if ROOM[a['piece']].get(z)))
            extra = set(a) - set(p['params']) - {'op', 'id', 'piece', 'at', 'when'}
            if extra: warns.append(f'{where}: {a["piece"]} does not know the setting(s) {sorted(extra)}')
            ids[a['id']] = a['piece']
        elif op == 'now':
            steps = L.get('steps') if isinstance(L.get('steps'), list) else []
            if not steps: errs.append(f'{where}: "now" lights a step of the plan, but the lesson has no "steps"')
            elif not isinstance(a.get('step'), int) or isinstance(a.get('step'), bool) or not 1 <= a['step'] <= len(steps): errs.append(f'{where}: "now" needs "step", a number from 1 to {len(steps)}')
        elif op in ('slip', 'trick', 'celebrate', 'wipe'):
            if op == 'wipe': ids.clear()
            if op == 'slip' and not L.get('source'): errs.append(f'{where}: slip is used but the lesson has no source')
            if op == 'trick' and not L.get('trick'): errs.append(f'{where}: trick is used but the lesson has no trick')
        else:
            if a.get('id') not in ids: return errs.append(f'{where}: action "{op}" on "{a.get("id")}", which is not on the board')
            if op == 'putaway': ids.pop(a['id'])
            elif op == 'caption':
                cap = str(a.get('text') or '')
                if len(cap) > 30: errs.append(f'{where}: caption is {len(cap)} characters; keep it to 30')
                for bad in RULES['never_say']:
                    if re.search(r'\b' + re.escape(bad) + r'\b' + PLACE_WORD.get(bad, ''), cap.lower()): errs.append(f'{where}: caption says "{bad}"')
            elif op != 'mark' and op not in PIECES[ids[a['id']]]['ops']: errs.append(f'{where}: the {ids[a["id"]]} piece has no action "{op}"')
    def speech(cid, where):
        c = L['clips'][cid]
        if c['who'] not in CATALOG['voices']: errs.append(f'{where}: unknown speaker "{c["who"]}"')
        if not c['s']: errs.append(f'{where}: nothing to say')
        for sen in c['s']:
            t, low = sen['t'], sen['t'].lower()
            if not t.strip(): errs.append(f'{where}: empty sentence')
            if '—' in t or '–' in t: errs.append(f'{where}: dash in "{t}"')
            for bad in RULES['never_say']:
                if re.search(r'\b' + re.escape(bad) + r'\b' + PLACE_WORD.get(bad, ''), low): errs.append(f'{where}: says "{bad}" in "{t}"')
            words = len(t.split())
            if words > 22: errs.append(f'{where}: sentence of {words} words: "{t}"')
            elif words > 18: warns.append(f'{where}: long sentence ({words} words): "{t}"')
            for a in sen['do']:
                if not isinstance(a.get('when', 0), (int, float)) or not 0 <= a.get('when', 0) <= 1: errs.append(f'{where}: "when" must be a number from 0 to 1')
                action(a, where)
    # facts first: they are what spoken numbers may lean on
    for f in L.get('facts', []):
        r = check_fact(f)
        if r is not True: errs.append(f'fact "{f}" is ' + ('false' if r is False else f'unreadable: {r}'))
        nums_in(f)
    nums_in(L.get('source') or {})
    nums_in(L.get('steps') or [])
    kid_turns, small = 0, bool(L.get('another'))   # `small`: one more way to see one step (another.py), a single part with no turn
    if not small and not RULES['length']['parts'][0] <= len(L['parts']) <= RULES['length']['parts'][1]: errs.append(f'{len(L["parts"])} parts; the recipe allows {RULES["length"]["parts"]}')
    for pi, part in enumerate(L['parts']):
        has_turn = False
        for si, st in enumerate(part['steps']):
            where = f'part {pi + 1} "{part["name"]}" step {si + 1}'
            if 'do' in st: [action(a, where) for a in st['do']]
            elif 'say' in st: speech(st['say'], where)
            elif 'wait' in st:
                if not 0 < st['wait'] <= 5000: errs.append(f'{where}: wait must be 1 to 5000 ms')
            elif 'turn' in st:
                t, has_turn, kid_turns = st['turn'], True, kid_turns + 1
                spec = TURNS.get(t.get('type'))
                if not spec: errs.append(f'{where}: no turn type "{t.get("type")}"'); continue
                extra = set(t) - set(spec['fields']) - set(CATALOG['turn_common']) - {'type'}
                if extra: warns.append(f'{where}: turn has unknown field(s) {sorted(extra)}')
                nums_in({k: t[k] for k in ('right', 'tiles', 'count', 'value') if k in t})
                if t['type'] == 'choose':
                    opts = [o['id'] for o in t.get('options', [])]
                    if len(opts) < 2: errs.append(f'{where}: choose needs at least two options')
                    if t.get('right') not in opts: errs.append(f'{where}: choose "right" is not one of the options')
                    for k in (t.get('reply') or {}):
                        if k not in opts: errs.append(f'{where}: reply for unknown option "{k}"')
                if t['type'] == 'number':
                    if 'right' not in t: errs.append(f'{where}: number turn has no "right"')
                    proof = t.get('proof')
                    if not proof: errs.append(f'{where}: number turn has no proof')
                    else:
                        r = check_fact(proof)
                        if r is not True: errs.append(f'{where}: proof "{proof}" is ' + ('false' if r is False else f'unreadable: {r}'))
                        elif check_fact(f'({proof.split("=")[-1]}) = {t.get("right")}') is not True: errs.append(f'{where}: proof "{proof}" does not end in the right answer {t.get("right")}')
                    if t.get('tiles') and t.get('right') not in t['tiles']: errs.append(f'{where}: the right answer is not among the tiles')
                    if t.get('into') and t['into'].get('id') not in ids: errs.append(f'{where}: "into" names a piece that is not on the board')
                if t['type'] in ('tap', 'sort', 'match', 'adjust'):
                    if t.get('on') not in ids: errs.append(f'{where}: turn is on "{t.get("on")}", which is not on the board')
                    elif t['type'] == 'tap' and not PIECES[ids[t['on']]].get('taps'): errs.append(f'{where}: the {ids[t["on"]]} piece cannot be tapped')
                    elif t['type'] == 'sort' and 'drop' not in PIECES[ids[t['on']]]['ops']: errs.append(f'{where}: the {ids[t["on"]]} piece does not take sorted cards')
                    elif t['type'] == 'match' and 'link' not in PIECES[ids[t['on']]]['ops']: errs.append(f'{where}: match needs a pairs piece')
                    elif t['type'] == 'adjust' and not PIECES[ids[t['on']]]['code'].get('knobs'): errs.append(f'{where}: the {ids[t["on"]]} piece has no knobs to adjust')
                    if t['type'] == 'match' and not isinstance(t.get('right'), dict): errs.append(f'{where}: match "right" must map each left card to its partner')
                    if t['type'] == 'adjust' and 'right' not in t: errs.append(f'{where}: adjust needs "right"')
                    if t['type'] == 'tap' and not any(k in t for k in ('count', 'right', 'value', 'match')): errs.append(f'{where}: tap needs count, right, value or match')
                if t['type'] == 'pick':
                    opts = [str(o['id']) for o in t.get('options', [])]; right = [str(r) for r in t.get('right') or []] if isinstance(t.get('right'), list) else None
                    if len(opts) < 3: errs.append(f'{where}: pick needs at least three options')
                    if not right: errs.append(f'{where}: pick "right" must be a list of option ids')
                    elif set(right) - set(opts): errs.append(f'{where}: pick "right" names an option that is not there')
                    elif len(right) == len(opts): warns.append(f'{where}: every option is right, so there is nothing to think about')
                if t['type'] == 'word':
                    tiles = [str(v) for v in t.get('tiles') or []]
                    if len(tiles) < 2: errs.append(f'{where}: word turn needs at least two tiles')
                    if str(t.get('right')) not in tiles: errs.append(f'{where}: the right word is not among the tiles')
                    into = t.get('into') or {}
                    if into.get('id') not in ids: errs.append(f'{where}: "into" names a piece that is not on the board')
                    elif not PIECES[ids[into['id']]]['code'].get('fill'): errs.append(f'{where}: the {ids[into["id"]]} piece has no blanks to fill')
                if t['type'] == 'order':
                    if sorted(t.get('right', [])) != list(range(len(t.get('items', [])))): errs.append(f'{where}: order "right" must list every item once')
                    if t.get('into') and t['into'].get('id') not in ids: errs.append(f'{where}: "into" names a piece that is not on the board')
                if not t.get('ask'): errs.append(f'{where}: turn has no "ask"')
                elif len(t['ask']) > 46: warns.append(f'{where}: the card text is long ({len(t["ask"])} characters)')
                for f in SAY_FIELDS:
                    if t.get(f): speech(t[f], where + ' ' + f)
                for cid in (t.get('reply') or {}).values(): speech(cid, where + ' reply')
                for o in t.get('options') or []:
                    if o.get('hear'): speech(o['hear'], where + ' hear')
                [action(a, where + ' then') for a in t.get('then', [])]
            else: errs.append(f'{where}: a step must be do, say, wait or turn')
        if part.get('kid') and not has_turn: errs.append(f'part {pi + 1} "{part["name"]}" is marked as a kid part but has no turn')
        if has_turn and not part.get('kid'): warns.append(f'part {pi + 1} "{part["name"]}" has a turn but is not marked kid')
    if kid_turns < RULES['length']['kid_turns_min'] and not small: errs.append(f'only {kid_turns} kid turn(s); the recipe needs at least {RULES["length"]["kid_turns_min"]}')
    for cid, c in L['clips'].items():
        for sen in c['s']:
            for n in spoken_numbers(sen['t']):
                if n > 10 and n not in supported: errs.append(f'spoken number {n} in "{sen["t"]}" is not backed by a fact, the problem or the board')
    return errs, warns

# ---------------------------------------------------------------- the introduction
def intro_errors(L):
    """A lesson written for a child opens with its introduction (prompts/writer.md): part 1, marked "intro", with no
    kid turn, the problem shown with a "?" where the answer goes, a piece that pictures it, a few sentences on what it
    asks, and nothing of the child's answer. The player shows a skip button while it plays. Lessons written before the
    introduction (the shipped examples, the library) are not held to this; the build is."""
    parts = L.get('parts') or []
    if not parts or not parts[0].get('intro'):
        return ['part 1 must be the introduction: mark it "intro": true, and use it to show what the problem asks before anything else (see "The introduction")']
    errs, acts, said = [], [], 0
    for st in parts[0]['steps']:
        if 'turn' in st:
            errs.append('part 1 is the introduction, so it has no kid turn: move the turn to a later part')
        elif 'do' in st:
            acts += st['do']
        elif 'say' in st:
            clip = L['clips'].get(st['say']) or {'s': []}
            said += len(clip['s'])
            acts += [a for sen in clip['s'] for a in sen.get('do') or []]
    if parts[0].get('kid'):
        errs.append('part 1 is the introduction: mark it "kid": false')
    shows = [a.get('show') for a in acts if a.get('op') == 'slip']
    if 'ask' not in shows:
        errs.append('part 1 must show the problem with {"op": "slip", "show": "ask"}, a "?" where the answer goes')
    if any(show in ('big', 'fixed') for show in shows):
        errs.append("part 1 never shows the child's answer: use slip \"ask\" there, and \"big\" (or \"fixed\") in part 2")
    if not any(a.get('op') == 'put' for a in acts):
        errs.append('part 1 must put up a piece that pictures what the problem is about')
    if said < 3:
        errs.append(f'part 1 says {said} sentence(s): the introduction needs 3 to 7 to say what the problem asks and what its numbers or words stand for')
    for index, part in enumerate(parts[1:], 2):
        if part.get('intro'):
            errs.append(f'part {index} is marked "intro": only part 1 is the introduction')
    return errs

LIT = ('glow', 'sun', 'ring')   # marks that light something up; "dim" and "off" do not
MAX_PUTS = 3
STEP_CHARS, FIND_CHARS = 24, 44


def _words_ok(text, label, errs):
    low = text.lower()
    if '—' in text or '–' in text: errs.append(f'{label} has a dash: "{text}"')
    for bad in RULES['never_say']:
        if re.search(r'\b' + re.escape(bad) + r'\b', low): errs.append(f'{label} says "{bad}": "{text}"')


# Text that was meant for a computer: a blank nobody filled in, or a value that is missing. A child never sees any of it.
JUNK = re.compile(r'\$\{|\{\{|\}\}|\{[a-zA-Z_][\w.]*\}|\[object |\bNaN\b|^\s*(?:undefined|null|None)\s*$|</?[a-z]+\s*/?>|<[a-z]+\s+[a-z-]+=|\bTODO\b|\blorem ipsum\b')
DOUBLED = re.compile(r'(?<!\.)\.\.(?!\.)|\?\.|!\.|,\.|,,|;;|!!|\?\?')


def _tidy(text, label, errs):
    if '—' in text or ' – ' in text: errs.append(f'{label} has a dash: "{text}"')
    if JUNK.search(text): errs.append(f'{label} has text a child should never see: "{text}"')
    if DOUBLED.search(text): errs.append(f'{label} has punctuation twice: "{text}"')


def shown_errors(L):
    """Every word a child reads that is not spoken: the title and the lines round the lesson, the turn cards, and what the
    script writes on the pieces."""
    errs, source = [], L.get('source') or {}
    for name in ('title', 'sub', 'trick', 'end'):
        if L.get(name): _tidy(str(L[name]), f'"{name}"', errs)
    for name in ('label', 'title', 'problem'):
        if source.get(name): _tidy(str(source[name]), f'"source.{name}"', errs)
    def board(value, where):
        if isinstance(value, str): _tidy(value, f'{where}: a word on the board', errs) if not value.startswith('icon:') else None
        elif isinstance(value, dict): [board(v, where) for k, v in value.items() if k not in ('op', 'id', 'piece', 'at', 'when', 'part', 'style')]
        elif isinstance(value, list): [board(v, where) for v in value]
    for pi, part in enumerate(L.get('parts') or []):
        where = f'part {pi + 1}'
        _tidy(str(part.get('name') or ''), f'the name of {where}', errs)
        for kind, item, _ in _events(L, part):
            if kind == 'act': board(item, where)
            elif kind == 'turn':
                if item.get('ask'): _tidy(str(item['ask']), f'{where}: "ask"', errs)
                for option in item.get('options') or []: board(option.get('t'), where)
                for name in ('tiles', 'items'): board([v for v in item.get(name) or [] if isinstance(v, str)], where)
    return list(dict.fromkeys(errs))


def _turn_piece(t):
    """The piece a kid turn works on, if it works on one."""
    if t.get('on'): return t['on']
    into = t.get('into')
    return into.get('id') if isinstance(into, dict) and into.get('id') else None


def _events(L, part):
    """A part's board actions and turns in the order they play: ('act', action, sentence key) and ('turn', turn)."""
    out, clips = [], L.get('clips') or {}
    def spoken(cid, key):
        for k, sen in enumerate((clips.get(cid) or {}).get('s') or []):
            out.append(('say', sen.get('t', ''), f'{key}.{k}'))
            out.extend(('act', a, f'{key}.{k}') for a in sen.get('do') or [])
    for si, st in enumerate(part.get('steps') or []):
        if 'do' in st: out.extend(('act', a, f'do{si}') for a in st['do'] or [])
        elif 'say' in st: spoken(st['say'], f's{si}')
        elif 'turn' in st:
            t = st['turn']; out.append(('turn', t, f't{si}'))
            out.extend(('act', a, f't{si}.then') for a in t.get('then') or [])
            reply = (t.get('reply') or {}).get(t.get('right')) if t.get('type') == 'choose' else None
            if reply or t.get('after'): spoken(reply or t['after'], f't{si}.after')
    return out


def structure_errors(L):
    """A lesson written for a child keeps to one problem, one picture and one plan (prompts/writer.md):
    - "source.find" says what we are finding, and shows above the board from the introduction on;
    - "steps" is the plan, 2 to 4 short steps, lit one after another with {"op": "now", "step": n}, the last one in the last part;
    - the main piece goes up in the introduction and the Watch part teaches on it; a kid turn before the last part
      works on a piece the child has already seen, never one put up for that turn; at most three pieces in all;
    - the Watch part stops short of the answer: nothing before the last part says or shows it;
    - marks are few: at most three that light something up in a part, two in a sentence.
    The shipped examples and the library were written before this and are not held to it; the build is."""
    parts, source, errs = L.get('parts') or [], L.get('source') or {}, []
    got_it = bool(source.get('right'))
    find = source.get('find')
    if not isinstance(find, str) or not find.strip():
        errs.append('add "find" inside "source": a short question that says what the problem wants us to find, like "How much do 8 months cost?". It shows above the board from the introduction to the end, so the child always knows what we are finding')
    else:
        if len(find) > FIND_CHARS: errs.append(f'"source.find" is {len(find)} characters: keep it to {FIND_CHARS} so it fits above the board')
        if not find.rstrip().endswith('?'): errs.append('"source.find" is a question: end it with "?"')
        _words_ok(find, '"source.find"', errs)
    steps = L.get('steps')
    if not isinstance(steps, list) or not 2 <= len(steps) <= 4 or not all(isinstance(x, str) and x.strip() for x in steps):
        errs.append('add "steps": the plan for solving the problem, 2 to 4 short steps that each start with a doing word, like ["Split the bar", "Find one part", "Count them all"]. It shows above the board, and {"op": "now", "step": 1} lights step 1 as the lesson does it')
        steps = []
    else:
        for x in steps:
            if len(x) > STEP_CHARS: errs.append(f'the step "{x}" is {len(x)} characters: keep each step to {STEP_CHARS}')
            _words_ok(x, 'a step', errs)
    answer = str(source.get('answer') or '').strip()
    watch_for = answer if re.fullmatch(r'\d+(\.\d+)?', answer) and not got_it and (('.' in answer) or int(answer) >= 10) and not re.search(r'(?<![\d.])' + re.escape(answer) + r'(?![\d.])', str(source.get('problem') or '')) else None
    token = re.compile(r'(?<![\d.])' + re.escape(watch_for) + r'(?![\d.])') if watch_for else None
    on_board, put_in, puts, lit_steps, last = {}, {}, 0, [], len(parts) - 1
    first_turn = next((i for i, p in enumerate(parts) if any('turn' in st for st in p.get('steps') or [])), None)
    watch = next((i for i in range(first_turn + 1, len(parts)) if not any('turn' in st for st in parts[i].get('steps') or [])), None) if first_turn is not None else None
    yours = next((i for i in range(watch + 1, last) if any('turn' in st for st in parts[i].get('steps') or [])), None) if watch is not None else None
    watch_uses_intro, told = False, set()
    for pi, part in enumerate(parts):
        name, lit, per_sentence = f'part {pi + 1} "{part.get("name", "")}"', 0, {}
        for kind, item, key in _events(L, part):
            if kind == 'say':
                if token and pi < last and pi not in told and (int(watch_for) in spoken_numbers(item) if '.' not in watch_for else token.search(item)):
                    told.add(pi); errs.append(f'{name} says the answer ({watch_for}) before the child finds it: stop one step short, and let the child find {watch_for} in the last part')
                continue
            if kind == 'turn':
                piece = _turn_piece(item)
                if piece and pi < last and (piece not in on_board or put_in.get(piece) == pi):
                    errs.append(f'{name}: the kid\'s turn works on "{piece}", which only goes up in this part. Teach on that piece in an earlier part and keep it on the board, so the child already knows it, or use the main piece')
                if token and pi < last and pi not in told and any(token.search(str(item.get(k, ''))) for k in ('right', 'count', 'value')):
                    told.add(pi); errs.append(f'{name}: the child finds the answer ({watch_for}) before the last part, so the last part only repeats it. Let this turn do one step, and the last part find {watch_for}')
                continue
            a, op = item, item.get('op')
            if token and pi < last and pi not in told and op not in ('slip',) and token.search(json.dumps({k: v for k, v in a.items() if k != 'when'}, ensure_ascii=False)):
                told.add(pi); errs.append(f'{name} shows the answer ({watch_for}) on the board before the child finds it: stop one step short, and let the child find {watch_for} in the last part')
            if op == 'put':
                puts += 1; on_board[a.get('id')] = a.get('piece'); put_in[a.get('id')] = pi
            elif op == 'putaway': on_board.pop(a.get('id'), None)
            elif op == 'wipe': on_board.clear()
            elif op == 'now' and isinstance(a.get('step'), int): lit_steps.append((pi, a['step']))
            elif op == 'mark' and a.get('style') in LIT:
                lit += 1; per_sentence[key] = per_sentence.get(key, 0) + 1
            if pi == watch and a.get('id') in on_board and put_in.get(a.get('id')) == 0 and op not in ('put', 'putaway'):
                watch_uses_intro = True
        if lit > 3: errs.append(f'{name} lights up {lit} things with marks: keep it to 3 at most. Mark only what a sentence points at and the child might miss; most sentences need no mark')
        if any(n > 2 for n in per_sentence.values()): errs.append(f'{name} lights up more than two things in one sentence: mark one thing, or two at most')
    if puts > MAX_PUTS + (1 if got_it else 0):
        errs.append(f'the lesson puts up {puts} pieces: keep it to {MAX_PUTS + (1 if got_it else 0)}. One main piece carries the whole lesson, from the introduction to the end; every new piece is a new picture the child has to work out')
    if watch is not None and not watch_uses_intro:
        errs.append(f'part {watch + 1} "{parts[watch].get("name", "")}" must teach on the main piece from the introduction: keep it on the board and show each step on it, instead of a new picture')
    if steps:
        ns = [n for _, n in lit_steps]
        if not ns: errs.append('the plan is never lit: light each step with {"op": "now", "step": 1} (then 2, ...) as the lesson does it')
        else:
            if ns[0] != 1: errs.append('light step 1 first, with {"op": "now", "step": 1}, when the lesson starts on the plan')
            if any(b < a for a, b in zip(ns, ns[1:])): errs.append('light the steps in order: the plan only goes forward')
            missing = [n for n in range(1, len(steps) + 1) if n not in ns]
            if missing: errs.append(f'step(s) {missing} of the plan are never lit: light every step as the lesson does it')
            if (last, len(steps)) not in lit_steps: errs.append(f'light the last step ({{"op": "now", "step": {len(steps)}}}) in the last part, where the child does it and finds the answer')
            if watch is not None and not any(pi == watch for pi, _ in lit_steps): errs.append(f'part {watch + 1} "{parts[watch].get("name", "")}" starts the plan: light step 1 there and show it on the main piece')
            if yours is not None and not any(pi == yours for pi, _ in lit_steps): errs.append(f'part {yours + 1} "{parts[yours].get("name", "")}" is a step of the plan: light the step the child does there')
    return errs

EASY_BOTTOMS = 40   # how big two bottoms may multiply to before a new fraction problem is a lot more work than the child's own

def _harder_fractions(ask, problem):
    """A new fraction problem is no harder than the child's own. 4/9 × 4/8 + 8/9 × 4/8 is the same kind as 3/7 × 1/5 + 2/7 × 1/5, and
    far more work: a child who gets it wrong may have lost the way in 48/72, not in what the lesson was about."""
    def fractions(text): return [(int(top), int(bottom)) for top, bottom in re.findall(r'(?<![\d/.])(\d+)/(\d+)(?![\d/])', str(text or '')) if int(bottom)]
    theirs, new = fractions(problem), fractions(ask)
    if not theirs or not new: return []
    errs = []
    simple = lambda pairs: all(gcd(top, bottom) == 1 for top, bottom in pairs)
    if simple(theirs) and not simple(new): errs.append('in the problem the child does alone, write every fraction in its simplest form (1/2, not 4/8), as in their own problem')
    size = lambda pairs: prod({bottom for _, bottom in pairs})
    if size(new) > max(EASY_BOTTOMS, 1.5 * size(theirs)): errs.append('the fractions in the problem the child does alone are harder than theirs: use smaller bottoms, so it checks the idea and not big multiplying')
    return errs

def alone_errors(L):
    """A lesson ends with one new problem the child does alone: that is how anyone finds out whether it worked. Only the child's own
    problem taken a step further ("right") does without, because its last part is a new problem already."""
    parts, source = L.get('parts') or [], L.get('source') or {}
    if source.get('right') or not parts: return []
    turns = [(pi, si, st['turn']) for pi, part in enumerate(parts) for si, st in enumerate(part.get('steps') or []) if 'turn' in st]
    alone = [entry for entry in turns if entry[2].get('alone')]
    if len(alone) != 1 or alone[0] is not turns[-1] or alone[0][0] != len(parts) - 1:
        return ['end the lesson with one new problem the child does alone: in the last part, after their own problem is solved and the board is cleared, add one last turn with "alone": true, the same kind of problem with new numbers, all of it in "ask"']
    part, at, turn = alone[0]; errs = []
    if not any(entry[0] == part and entry[1] < at for entry in turns): errs.append('in the last part the child first finds the answer to their own problem, and only then gets the new one ("alone")')
    if turn.get('type') not in ('number', 'choose', 'word'): errs.append('the turn the child does alone is a number, choose or word turn: there is no picture left to work on')
    if turn.get('type') == 'choose' and not turn.get('must'): errs.append('the turn the child does alone needs "must": true, so only the right answer counts')
    numbers = lambda text: re.findall(r'\d+/\d+|\d+(?:\.\d+)?', ungroup(str(text or '')))   # 2/5 is a new number beside 2/7 and 1/5
    if not str(turn.get('ask') or '').strip(): errs.append('put the whole new problem in "ask" on the turn the child does alone')
    elif numbers(turn['ask']) and set(numbers(turn['ask'])) <= set(numbers(source.get('problem'))):
        errs.append('the problem the child does alone needs new numbers, not the ones from their own problem')
    else: errs += _harder_fractions(turn['ask'], source.get('problem'))
    up = {}
    for pi, one in enumerate(parts):
        for kind, item, _ in _events({**L, 'parts': parts}, {**one, 'steps': one['steps'][:at]} if pi == part else one):
            if kind != 'act': continue
            if item.get('op') == 'put': up[item.get('id')] = item.get('piece')
            elif item.get('op') == 'putaway': up.pop(item.get('id'), None)
            elif item.get('op') == 'wipe': up.clear()
    if up: errs.append(f'clear the board before the problem the child does alone: put away {", ".join(sorted(str(key) for key in up))}')
    return errs

# ---------------------------------------------------------------- is it clear, and is it for this child?
# The words a direction starts with. "Now tap the sign" is a direction too.
DIRECTION = re.compile(r"^(?:now|next|first|then|ok|okay|great|good)?,?\s*(?:you\s+)?(tap|pick|choose|select|find|drag|sort|match|put|type|write|fill|press|move|slide|circle|shade|color|colour|build|draw|group|mark|label|cross|count)\b", re.I)
CLASS_CLAIM = re.compile(r"\b(?:your|the|his|her)\s+(?:teacher|class|classroom)(?:['\u2019]s)?\b|\b(?:in|from) class\b|\bthe way you (?:learned|learnt|were taught)\b", re.I)


def _direction(text):
    found = DIRECTION.match(str(text or '').strip())
    return found[1].lower() if found else None


def _content(text):
    """The words that say what a direction is about."""
    return {word.rstrip('s') for word in re.findall(r'[a-z]{3,}|\d+(?:/\d+)?', str(text).lower()) if not DIRECTION.match(word) and word not in {'the', 'and', 'that', 'this', 'with', 'for', 'you', 'your', 'one', 'are', 'all', 'then', 'now', 'from', 'each', 'every'}}


def clear_errors(L):
    """One direction at a time. The card tells the child what to do, and what the friend said last (it is still in the speech bubble
    while the child works) never asks for something else. What a kid turn starts with is not lit up already."""
    errs, clips = [], L.get('clips') or {}
    for pi, part in enumerate(L.get('parts') or []):
        where, heard, lit = f'part {pi + 1} "{part.get("name", "")}"', '', {}
        for kind, item, _ in _events(L, part):
            if kind == 'say': heard = item
            elif kind == 'act' and item.get('op') == 'mark':
                lit.pop(item.get('id'), None)
                if item.get('style') in LIT: lit[item.get('id')] = str(item.get('part') or '')
            elif kind == 'act' and item.get('op') in ('putaway', 'wipe'): lit = {} if item['op'] == 'wipe' else {k: v for k, v in lit.items() if k != item.get('id')}
            elif kind == 'turn':
                ask = str(item.get('ask') or '')
                directions = [found for found in map(_direction, re.split(r'(?<=[.!?])\s+|,\s*(?:and\s+)?then\s+|\s+and then\s+', ask)) if found]
                if len(directions) > 1: errs.append(f'{where}: the card gives two directions in "{ask}": ask for one thing, and give the next one its own turn')
                card, bubble = directions[0] if directions else None, _direction(heard)
                # "Fill every row." under "Tap the empty squares to fill every row." is one direction said twice. Two that share few words are two.
                mine, theirs = _content(ask), _content(heard)
                if card and bubble and card != bubble and len(mine & theirs) * 2 < len(mine):
                    errs.append(f'{where}: the card says "{ask}" while the speech bubble still says "{heard}": both are on the screen together, so the last line before a turn says the same thing as the card, or asks a question about it')
                heard = ''
    return errs


def level_errors(L, level):
    """Sentences as long as this child can take in, by their grade (level.py). Counted as they are said out loud."""
    if not level: return []
    most, never = level['words'], level['never_over']
    lines = [sen['t'] for clip in (L.get('clips') or {}).values() for sen in clip['s']]
    count = lambda text: len(re.findall(r"[^\s]+", text))
    over, far = [t for t in lines if count(t) > most], [t for t in lines if count(t) > never]
    errs = [f'"{t}" is {count(t)} words: a child in grade {level["kid_grade"]} needs {most} at most. Say it in two sentences' for t in far[:6]]
    if not far and len(over) * 4 > len(lines): errs.append(f'{len(over)} of {len(lines)} lines are longer than {most} words, which is too much for grade {level["kid_grade"]}: shorten them, like "{over[0]}"')
    return errs


def way_errors(L, way):
    """A lesson only says "your teacher" or "your class" when the page itself shows how the class does it (method.py)."""
    if way and way.get('class_way'): return []
    texts = [sen['t'] for clip in (L.get('clips') or {}).values() for sen in clip['s']] + [str(L.get(k) or '') for k in ('title', 'sub', 'trick', 'end')]
    return [f'"{t}" says how the class does it, and nothing on the page shows that: say "one way" or just do the step' for t in texts if CLASS_CLAIM.search(t)][:3]


def another_errors(L, turn, avoid=()):
    """One more way to see one step (another.py): one short part, no turn, one new picture, and never the answer the child is about to give."""
    parts, errs, puts, said = L.get('parts') or [], [], [], 0
    if len(parts) != 1: return ['return exactly one part']
    texts = []
    for kind, item, _ in _events(L, parts[0]):
        if kind == 'turn': errs.append('no turn here: the child does their own step right after this')
        elif kind == 'say': said += 1; texts.append(item)
        elif item.get('op') in ('slip', 'trick', 'now', 'celebrate'): errs.append(f'leave out "{item["op"]}": this is only one step seen another way')
        else:
            if item.get('op') == 'put': puts.append(item.get('piece'))
            texts.append(json.dumps({k: v for k, v in item.items() if k not in ('op', 'id', 'piece', 'at', 'when', 'style', 'part')}, ensure_ascii=False))
    if not 4 <= said <= 9: errs.append(f'it says {said} sentence(s): use 4 to 8')
    if not 1 <= len(puts) <= 2: errs.append(f'it puts up {len(puts)} pieces: use one, or two at most')
    for piece in puts:
        if piece in avoid: errs.append(f'the child has just seen "{piece}" and it did not help: use another kind of picture')
    right = str(turn.get('right') if turn.get('type') in ('number', 'word') else next((o.get('t') for o in turn.get('options') or [] if o.get('id') == turn.get('right')), '') or '').strip()
    if re.fullmatch(r'-?\d+(?:\.\d+)?|(?:\d+ )?\d+/\d+', right) and (not right.isdigit() or int(right) >= 10):
        token = re.compile(r'(?<![\d./])' + re.escape(right) + r'(?![\d/]|\.\d)')
        if any(token.search(with_fractions(t)) for t in texts): errs.append(f'it gives away {right}, the answer to the step the child is on: show the idea with other numbers, or stop one move short')
    return list(dict.fromkeys(errs))


# ---------------------------------------------------------------- timing without sound
def silent_timing(L):
    """Give every clip the timing the player needs when there is no recorded voice: about 15 characters a second,
    with the same pauses between sentences that the voiced clips have. Used by tests and when a voice is not set up."""
    total = 0.0
    for c in L['clips'].values():
        pos = .06
        for i, sen in enumerate(c['s']):
            dur = max(.9, len(aloud(sen['t'])) / 15)
            sen['a'], sen['b'] = round(pos, 2), round(pos + dur, 2); pos += dur
            if i < len(c['s']) - 1: pos += pause_after(sen['t'])
        c['d'] = round(pos + .15, 2); total += c['d']
    L['voiced'] = False
    return round(total, 1)

def pause_after(sentence):
    """The silence between two sentences of one clip, in seconds. A little shorter after an exclamation."""
    return .62 if sentence.endswith('!') else .8
