"""The kit dataset: every piece, action, kid-turn type and rule a lesson writer (a person or a model) may use.
kit_md() is the reference handed to the writer; kit_md([names]) is the slice for one lesson."""
import json, pathlib
HERE = pathlib.Path(__file__).parent

# The kit as last assembled (kit/specs.json, written by assemble.py). Reading the file needs no Node, so the app can
# start without it. After a kit edit, `python -m backend.lessons kit` assembles again and rewrites the file.
_DATA = json.loads((HERE / 'specs.json').read_text())
GROUPS = ('Counting and number', 'Place value', 'Operations', 'Fractions, decimals, percent', 'Measurement', 'Data and chance', 'Geometry', 'Algebra and functions', 'Words and sounds', 'Sentences and reading', 'Reading and writing organizers', 'General')
PIECES = {n: {**spec, 'status': 'ready', 'code': _DATA['code'][n]} for n, spec in _DATA['specs'].items()}
for _p in PIECES.values():   # a piece filed under a group the kit does not have goes under General
    if _p.get('group') not in GROUPS: _p['group'] = 'General'
for _n, _p in json.loads((HERE / 'planned.json').read_text()).items():
    if _n not in PIECES: PIECES[_n] = {**_p, 'status': 'planned'}

ROOM = json.loads((HERE / 'room.json').read_text()) if (HERE / 'room.json').exists() else {}   # measured by pipeline/kitcheck.py

BOARD = {
 "zones": {"left": "narrow column on the left (350 wide), the usual home of the written problem; only pieces without a room note fit here", "right": "the wide area on the right (650 wide); every piece fits here", "full": "the whole width (1040); use it when the lesson has one or two wide pieces and nothing on the left"},
 "ops": {
  "put": {"id": "a short name you choose", "piece": "piece type", "at": "left | right | full", "...": "the piece's own settings"},
  "putaway": {"id": "take one piece off the board"}, "wipe": {},
  "mark": {"id": "", "part": "a part name from the piece", "style": "glow | sun | dim | ring | off"},
  "caption": {"id": "", "text": "a few words written under that piece (at most 30 characters); leave text out to take the caption away"},
  "slip": {"show": "ask (the kid's problem, centre stage, with a ? where the answer goes: the introduction; the lesson's \"find\" goes up above the board and stays) | big (the kid's own problem with their answer, centre stage) | pin (tucked into the top bar) | fixed (shown with the right answer)"},
  "now": {"step": "the step of the lesson's \"steps\" plan being done now, from 1. The plan shows above the board: this step lights up and the ones before it get a tick"},
  "trick": {"show": "true (stick the trick on the board) | 'keep' (it flies into the trick book)"},
  "celebrate": {}}}

TURNS = {
 "choose": {"what": "Two or three buttons.", "fields": {"ask": "short words on the card", "options": "list of {id, t, hear}: t is a few words, or \"icon:name\" for a picture; give hear (a word or sentence) and the kid can tap to listen to that option", "right": "id of the right option", "must": "true if only the right option moves on; leave out for a think-first question where either answer moves on", "reply": "{option id: what Sidekick says back}"}},
 "number": {"what": "The kid gives a number, by dragging a tile or on a keypad.", "fields": {"ask": "", "right": "the number", "proof": "REQUIRED: the fact that makes it right, like '17 - 9 = 8'", "tiles": "list of numbers to offer (include the slip), or leave out for a keypad. When the answer is a fraction or a mixed number the card shows a top box and a bottom box (and one in front for the whole number), so never ask for a slash", "commas": "true writes big tile numbers with commas, like 47,000 (leave out where the slip is a number written without them)", "keys": "extra keypad keys: . for decimals, - for negatives", "into": "{id, slot}: where the answer lands on the board", "slip": "the answer the known slip would give"}},
 "tap": {"what": "The kid taps things on a piece.", "fields": {"ask": "", "on": "piece id", "group": "which tappable group, when the piece has more than one", "count": "tap this many new ones (any of them); what is already picked does not count", "right": "or the exact indexes to tap now; leave out what the lesson already picked, and never ask for something only a tap off can do", "value": "or the value to pick (numberline)", "match": "or the words to pick (text)"}},
 "order": {"what": "The kid taps cards in the right order.", "fields": {"ask": "", "items": "list of strings (\"icon:name\" for a picture)", "right": "list of indexes into items, in the right order", "into": "{id}: a tiles piece that takes the finished order"}},
 "sort": {"what": "The kid sends each waiting card to a box. Works on any piece that takes cards (the kit list marks them). A card written \"icon:name\" shows as a picture.", "fields": {"ask": "", "on": "the piece id", "right": "{card text: box index}"}},
 "match": {"what": "The kid pairs up the cards of a pairs piece: tap one on the left, then its partner on the right.", "fields": {"ask": "", "on": "the pairs piece id", "right": "{left index: right index} for every left card"}},
 "pick": {"what": "Several buttons; the kid switches on every one that fits, then presses Check.", "fields": {"ask": "", "options": "list of {id, t}: t is a few words, or \"icon:name\" for a picture", "right": "list of the ids that must be on, and no others"}},
 "word": {"what": "The kid drags a word tile (or a picture tile) into a blank on a piece. Like a number turn, but for words, so there is no proof.", "fields": {"ask": "", "tiles": "list of words to offer (\"icon:name\" for a picture)", "right": "the tile that fits", "into": "{id, slot}: the blank it lands in"}},
 "adjust": {"what": "The kid presses the piece's own knobs (more, less, later, earlier) until it shows the right value, then presses Check.", "fields": {"ask": "", "on": "piece id (the piece must list knobs)", "right": "the value the piece must show", "knobs": "optional list of knob numbers to offer"}},
}
TURN_COMMON = {"hint": "what Sidekick says when the kid presses Hint", "not_yet": "what Sidekick says after a miss", "then": "board actions to run once the kid is right", "after": "what Sidekick says once the kid is right", "alone": "true on the last turn of the lesson only: a new problem of the same kind that the kid does without the picture"}

RECIPE = [
 {"name": "What it asks", "kid": False, "intro": True, "job": "The introduction, marked \"intro\": true. Greet the kid (by name only when the brief gives one). Show their problem with slip \"ask\": the lesson's \"find\" shows above the board. Say what we are finding, put up the main piece with their problem on it, name what each number or key word stands for, explain any word a kid might not know, and say what kind of answer it wants. Do not solve it and never show the kid's answer. No kid turn: a kid may skip this part."},
 {"name": "Your page", "kid": False, "job": "Show the kid's own answer next to their problem (slip \"big\"), in one or two lines, then pin it. A kid who skipped the introduction starts here, so it must make sense alone. Never say the answer was wrong."},
 {"name": "You try", "kid": True, "job": "Before any explaining, one think-first question about the key idea, on the main piece, that walks straight into the known slip. Either answer moves on; the reply differs."},
 {"name": "Watch", "kid": False, "job": "Say the plan in one sentence, then do step 1 on the main piece (light it with {\"op\": \"now\", \"step\": 1}): say the step, show it on the piece, say why it works. Do the next step the same way if there are three or four. Stop one step before the answer: never say or show the answer here."},
 {"name": "Your turn", "kid": True, "job": "Light the next step. The kid does it with their own hands on the same main piece, on their own problem. No new piece, and not a different problem yet."},
 {"name": "A trick", "kid": False, "job": "The lime friend gives one short rule of thumb to keep. It goes into the trick book."},
 {"name": "Finish it", "kid": True, "job": "Light the last step. Still on the same picture, the kid does it and gives the answer to their own problem. Celebrate and show the fixed problem. Then clear the board and give one new problem of the same kind, new numbers, no picture (a turn with \"alone\": true). End on what they did, and offer the game."},
]

RULES = {
 "voice": ["Short sentences that flow. No fragments of three words in a row.", "One idea per sentence. \"level\" in the brief says how many words this child can take in.", "Write numbers as digits everywhere, also in speech (\"3 times 1 is 3\"): the voice reads them as words.", "Write a fraction as 3/7 and a mixed number as 2 3/4, also in speech. The child always sees it stacked, top over bottom, and the voice says three sevenths. Never write \"over\" or spell a fraction out.", "Words for this child's own grade, not the grade of the skill.", "Warm, never gushing. Praise what the kid did, not how smart they are."],
 "never_say": ["wrong", "incorrect", "fail", "failed", "behind", "gap", "grade level", "stupid", "dumb", "bad job", "easy"],
 "never_use": ["em dashes", "emoji"],
 "math": ["Every equation or comparison the lesson relies on goes in \"facts\". Code checks each one.", "Every number above ten that is spoken must appear in a fact, the kid's problem, or a piece on the board.", "Every number turn carries a proof."],
 "board": ["Show an idea on a piece before, or as, it is said. Never explain in words what the board has not shown.", "At most three pieces on the board at once.", "Two pieces in one zone share its room, so each is drawn smaller. A lesson is stopped when a piece's words come out too small to read, or when the turn card is too full: keep the words on the card short (ask at most about 30 characters) when the piece has long buttons.", "A kid should read as little as possible. Where a picture can be the answer, use one: an option, tile, card or step written \"icon:name\" shows as a picture.", "A caption under a piece is at most 30 characters, and only names what the picture just showed.", "Tie each board action to the sentence that names it, with \"when\" from 0 to 1 for how far through the sentence it fires.", "One main piece carries the lesson: it goes up in the introduction and stays on the board to the end. At most three pieces are put up in the whole lesson.", "Mark sparingly: at most three marks that light something up (glow, sun, ring) in a part, and at most two in a sentence. The board lights one thing at a time, so a new mark turns the last one off."],
 "length": {"parts": [3, 7], "kid_turns_min": 2, "speech_seconds": [40, 190]},
}
VOICES = {"o": {"who": "the orange friend, who teaches", "engine_voice": "af_heart", "speed": 0.86}, "l": {"who": "the lime friend, who brings the trick", "engine_voice": "am_puck", "speed": 0.85}}

for _n, _p in PIECES.items():  # a piece action may never share a name with a board action
    assert not set(_p.get("ops", {})) & set(BOARD["ops"]), (_n, set(_p["ops"]) & set(BOARD["ops"]))
    assert not set(_p.get("params", {})) & {"op", "id", "piece", "at", "when"}, (_n, "setting name clashes with an action field")

# Pieces built on the server (backend/lessons/newpiece.py) join the kit here, as the new-piece gate read them. Another
# process may build one while this one runs, so a lesson build calls refresh() first.
_EXTRA = {'stamp': None}
def refresh():
    from .assemble import extra_dir
    folder = extra_dir()
    file = folder / 'specs.json' if folder else None
    try:
        stamp = file.stat().st_mtime_ns if file and file.exists() else None
    except OSError:
        stamp = None
    if stamp is None or stamp == _EXTRA['stamp']:
        return
    try:
        data = json.loads(file.read_text())
    except (OSError, ValueError):
        return
    _EXTRA['stamp'] = stamp
    for n in [n for n, p in PIECES.items() if p.get('built_on_server') and n not in (data.get('specs') or {})]: PIECES.pop(n); ROOM.pop(n, None)   # taken out of the kit (newpiece.retire)
    for n, spec in (data.get('specs') or {}).items():
        if n in _DATA['specs'] or n not in (data.get('code') or {}) or not (folder / 'pieces' / f'{n}.js').exists():
            continue   # a shipped piece always keeps its name
        if set(spec.get('ops', {})) & set(BOARD['ops']) or set(spec.get('params', {})) & {'op', 'id', 'piece', 'at', 'when'}:
            continue
        PIECES[n] = {**spec, 'status': 'ready', 'code': data['code'][n], 'built_on_server': True, 'passed': n in (data.get('passed') or {})}   # passed: a lesson that uses it was found clear (newpiece.passed)
        if PIECES[n].get('group') not in GROUPS: PIECES[n]['group'] = 'General'
    for n, room in (data.get('room') or {}).items():
        if n in PIECES and PIECES[n].get('built_on_server'): ROOM[n] = room

CATALOG = {"version": 1, "pieces": PIECES, "board": BOARD, "turns": TURNS, "turn_common": TURN_COMMON, "recipe": RECIPE, "rules": RULES, "voices": VOICES}

def _args(v):
    if isinstance(v, str): return v
    return ", ".join(f"{a}: {d}" if d else a for a, d in v.items())

def _entry(name):
    p = PIECES[name]; L = [f"\n### {name}", p["what"] + " Use for: " + p["use"]]
    if p.get("params"): L.append("- settings: " + "; ".join(f"`{k}` {v}" for k, v in p["params"].items()))
    if p.get("ops"): L.append("- actions: " + "; ".join(f"`{k}`" + (f" ({_args(v)})" if v else "") for k, v in p["ops"].items()))
    for key, label in (("taps", "kid can tap"), ("slots", "answer slots"), ("parts", "parts to mark"), ("knobs", "kid can adjust")):
        if p.get(key): L.append(f"- {label}: {p[key]}")
    if p["code"].get("sortable"): L.append("- works with the sort turn")
    wide = ROOM.get(name, {}).get("left") is False
    if wide: L.append("- room: wide. Put it at right or full, never at left." if ROOM[name].get("right") else "- room: very wide. Put it at full.")
    L.append("- example: `" + json.dumps({"op": "put", "id": "x", "piece": name, "at": "right", **p["sample"]["params"]}, ensure_ascii=False) + "`")
    return L

READING_GROUPS = ('Words and sounds', 'Sentences and reading', 'Reading and writing organizers')

def kit_md(only=None, subject=None, rest=True):
    """The whole kit reference, or (with a list of piece names) a slice for one lesson: those pieces in full,
    every other piece as one line, then the same board actions, turns, recipe and rules. A math lesson is not shown the
    reading pieces, which are 4 in every 10. With `rest` off the one-line list is left out (one step seen another way)."""
    L = ["# The lesson kit", "", "Everything a lesson script may use. Anything not listed here does not exist.", ""]
    groups = {}
    for name, p in PIECES.items():
        if p["status"] == "ready": groups.setdefault(p.get("group", "General"), []).append(name)
    if only is None:
        L.append("Pieces by group: " + "; ".join(f"**{g}**: {', '.join(sorted(ns))}" for g, ns in sorted(groups.items())))
        for g, names in sorted(groups.items()):
            L += ["", f"## {g}"]
            for name in sorted(names): L += _entry(name)
    else:
        picked = [n for n in dict.fromkeys(list(only)) if n in PIECES and PIECES[n]["status"] == "ready"]
        L += ["## Pieces picked for this lesson", "", "These are written out in full. Start here."]
        for name in picked: L += _entry(name)
        if subject == 'Math': groups = {g: [n for n in names if n in picked] if g in READING_GROUPS else names for g, names in groups.items()}
        if rest: L += ["", "## Every other piece, one line each", "", "You may use any of these too, but only after reading its full entry. To get entries, reply with", "", '    {"need_entries": ["name", "name"]}', "", "instead of a script, and you will be sent this reference again with those pieces written out in full.", "Never guess a piece's settings or actions from its one line."]
        for g, names in sorted(groups.items()):
            others = [n for n in sorted(names) if n not in picked]
            if rest and others: L += ["", f"**{g}**"] + [f"- `{n}`: {PIECES[n]['what']}" for n in others]
    planned = [n for n, p in PIECES.items() if p["status"] != "ready"]
    if planned: L += ["", "## Planned, do not use yet", "", ", ".join(planned)]
    L += ["", "## Board actions", ""] + [f"- `{k}`: " + _args(v) for k, v in BOARD["ops"].items()]
    L += ["", "Zones: " + "; ".join(f"`{k}` {v}" for k, v in BOARD["zones"].items())]
    L += ["", "## Kid turns", ""] + [f"- `{k}`: {v['what']} Fields: " + "; ".join(f"`{a}` {d}" if d else f"`{a}`" for a, d in v["fields"].items()) for k, v in TURNS.items()]
    L += ["", "Every turn may also have: " + "; ".join(f"`{k}` {v}" for k, v in TURN_COMMON.items())]
    L += ["", "## The recipe", ""] + [f"{i + 1}. **{r['name']}**{' (kid turn)' if r['kid'] else ''}{' (introduction, skippable)' if r.get('intro') else ''}: {r['job']}" for i, r in enumerate(RECIPE)]
    L += ["", "## Rules", ""] + [f"- {r}" for k in ("voice", "math", "board") for r in RULES[k]]
    L += ["- Never say: " + ", ".join(RULES["never_say"]) + ".", "- Never use: " + ", ".join(RULES["never_use"]) + "."]
    return "\n".join(L) + "\n"

def write_docs():
    """Write the kit reference for people (KIT.md) and the machine form the lab page reads (catalog.json). Neither is committed."""
    (HERE / "catalog.json").write_text(json.dumps(CATALOG, ensure_ascii=False, indent=1))
    (HERE / "KIT.md").write_text(kit_md())
    ready = [k for k, v in PIECES.items() if v["status"] == "ready"]
    return {"pieces": len(PIECES), "ready": len(ready), "actions": sum(len(PIECES[k]["ops"]) for k in ready) + len(BOARD["ops"]), "turn_types": len(TURNS), "kit_md_chars": len(kit_md())}
refresh()
