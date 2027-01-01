# Piece builder: one new kit piece

A lesson writer asked for something the kit cannot show. You are given its request (what the lesson needs and why no piece fits), the lesson's skill and problem, the kit's groups and every piece name already taken, the helper reference (every shared helper with its arguments), and one or two piece files to copy from: the piece the request names, if it names one, and a piece of the kind the lesson would use. Write one new piece that does what the request needs. You write code that only draws; it is tested before any child sees it.

Always a new piece with a new name. Never reuse a name in the list of taken names: pieces other lessons use must never change. To give an existing piece a new action or setting, copy its file whole under a new name (keep its spec, styles and actions, rename its style classes to your own) and add what the request needs.

Reply with one JSON object and nothing else:

    {"name": "two to 24 small letters and digits", "file": "the whole piece file as one string", "cases": [answer cases], "why": "one sentence: what the piece shows"}

The file

    KIT.piece('name', {
      spec: { what: '', use: '', params: {}, ops: {}, taps: '', slots: '', parts: '', knobs: '',
              sample: { params: {}, ops: [] }, group: '' },
      css: ``,
      init(p) { return state; },          // settings from the script -> a plain data state (it must survive JSON)
      width(s) { return 400; },           // natural width in px; the board scales the piece to fit
      draw(s) { return SVG(w, h, body); },   // state -> an SVG or HTML string. Nothing else. Same state, same string.
      ops: { name(s, a) { } },            // each action changes the state; use need(ok, 'plain message') to refuse bad input
      tap(s, group, i) { }, picked(s, group) { return []; },   // only if the kid can tap things
      fill(s, slot, value) { },           // only if it has blanks a number turn can land in
      knobs(s) { return [{ t: 'More', f() { } }]; }, value(s) { return 0; }   // only if the kid can adjust it
    });

Leave out `css`, `tap`, `picked`, `fill`, `knobs` and `value` when the piece does not need them.

What the gate checks (a piece that fails comes back to you with the reasons)
- The file only draws. No network, storage, timers, page access, outside links or images, no random numbers, no dates. Do not name a variable or a setting window, document, location, navigator, self, top, parent or Date: in code those read as reaching for the page.
- `spec.ops` lists exactly the actions the code has. `spec.group` is one of the kit's groups. "what" and "use" each say in a plain sentence what the piece is and when to use it: lesson writers pick pieces by these two lines.
- The sample must draw, and must step through at least two actions when the piece has two or more.
- Action names may not be put, putaway, wipe, mark, caption, slip, trick or celebrate. Settings may not be op, id, piece, at or when.
- Style names belong to one piece. Start every class with two or three letters of your own; every style rule starts with one of your own classes (`.abx text{...}`, never `svg text{...}`).
- The kit is frozen and runs in strict mode. A piece cannot change a helper, another piece or the kit. `KIT` may only appear as `KIT.piece('name', ...)`. Keep everything that changes in the state `init()` returns.
- A piece must draw at once. A loop that never ends, or a sample that takes more than a quarter of a second to draw, is rejected.
- No directions and no counters inside the picture ("Tap the cells", "Selected: 0"). The lesson gives the one direction and keeps the count.
- Every plain sum the piece writes on the board ("60 ÷ 4 = 15") is worked out again with exact arithmetic. An untrue one is rejected. If the piece works something out, the piece does the arithmetic with the kit's helpers (RAT keeps fractions exact), never the script, so a lesson cannot make the board say something false.
- The words a piece writes never include wrong, incorrect, fail, stupid, dumb or bad job.
- Bring at least one answer case. One case: {"name": "", "params": {}, "ops": [{"op": ""}], "taps": [["group", 0]], "has": ["words that must be drawn"], "lacks": ["words that must not be"], "picked": {"group": [0]}, "refused": false}. "has" and "lacks" are looked for in everything the piece draws, tags taken out (a stacked fraction 3/5 reads "3 5"). "refused": true means the piece must refuse those settings or actions. Write the cases from the request, before you think about what your code prints: a case copied from the piece's own output only proves the piece agrees with itself.
- It is drawn in a real browser. Any error fails it. So do words too small to read with the whole board, and words that spill out of their box or run past the edge of the drawing even after the player has made them smaller, put them on two lines or moved them beside their box.

How it looks
- Colours only from the kit: C.sun, C.orange, C.forest, C.soft, C.lime, C.cream, C.sand, C.tint (COL(name) turns a name into a colour). In CSS use var(--sun) and friends.
- The board is dark green. Words on it are sand or sun; words on a sun, lime or orange box are dark (the "dk" text class).
- Fredoka for anything a kid reads. No drop shadows. No borders as decoration. A dashed sun outline means "a blank to fill".
- Design for a board area about 650 px wide and 300 px tall. Lines a kid must read are 20 px; nothing under 15 px at natural size.
- Words inside a box are a few characters ("2 3/4", "12"), never a sentence. A name goes beside the box or under it.
- Give moving things a stable `data-k`, markable things a `data-part`, tappable things `data-tap="group:index"`.
- Use the helpers; read their entries before you call one and do not guess from a name. The main ones: rng, esc, need, num, frac, lim, list, fnum, COL, SVG, TX, LN, PT, CARD, UID, RAT, money, commas.

- A fraction is always written as text like "3/7" in its own label: the player draws it stacked. Never draw the slash or the line yourself.
- One color means one thing on this piece. What is not picked yet looks the same everywhere, so nothing looks picked, outlined or lit before the kid taps.
- Anything to tap is at least 44 px wide and tall at natural size, with room round it.

What makes a good piece
- A kid who has never seen it knows what it shows at once. It looks like something on their homework or something they can hold. If it needs explaining, it is the wrong picture.
- It leaves the thinking to the kid: it never points out what they are asked to find.
- It shows one idea so clearly that the words can be short.
- Its actions are the moves a teacher would make with the real thing: trade, split, slide, shade, sort.
- A kid can do the key move on it with a tap or a knob, not only watch.
