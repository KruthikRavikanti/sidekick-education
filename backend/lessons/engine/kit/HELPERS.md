# Kit helpers

Made by `python -m backend.lessons kit` from `kit/helpers.js`. Do not edit by hand.

## Read this first

- `need(ok, message)` stops the piece with the message when `ok` is false. It returns nothing, so never write `const a = need(...)`.
- Put `esc(text)` round every word that comes from a setting before it goes into a drawing. `TX(...)` does it for you.
- Money: `money(cents)` writes whole cents as money (`money(50)` is "$0.50", `money(-125)` is "−$1.25") and `cents("$1.25")` reads it back as 125. Do not format money by hand.
- `frac("3/5")` is a stacked fraction for an HTML drawing. Inside an SVG use `RICH` or two `TX` lines.
- `WORDS` is the shared behaviour of the pieces that show a sentence as words to tap. It is not a function that splits text; for that write `String(t).trim().split(/\s+/)`.
- `KIT` is only for `KIT.piece('name', { ... })`. For a fresh id (a clip path) use `UID('xx')`.
- The helpers and every piece are frozen. Keep anything that changes in the state object your `init()` returns.
- A piece may call another piece's own functions as `PIECES.name.fn(...)`, and its own the same way.
- The names below are taken. Do not use one for a variable of your own if you then set something on it (`list[0] = 1`): the gate reads that as changing a shared helper.
- Colours come from `C` (sun, orange, forest, soft, lime, cream, sand, tint) or the stylesheet's `var(--sun)` and friends. No borders, no shadows, no other colours.

## Every helper


**Board pieces. Each piece: init(params) -> state, width(state), draw(state) -> html, ops{name(state, args)}, and for kid taps: tap(state, group, index), picked(state, group), optional indexOf(state, value), fill(state, slot, value). Elements carry data-k (a stable key, used for motion), data-tap="group:index", data-slot, data-part.**

- `rng(n)`
- `esc(s)`
- `need(ok, msg)`
- `num(v)`
- `frac(t)`  a mark after it, like 1/2, stays outside
- `PLACES`: a list of 5 (ones, tens, hundreds, thousands, ten-thousands)
- `BK`: holds ones, tens, hundreds

**Splits text into sentences. A period after Mr, Mrs, Ms, Dr, St, Mt, Jr, Sr or vs does not end a sentence, and neither does one inside a number (3.5). A closing quote stays with its sentence, and a quote followed by a small letter ("Stop!" she said.) stays whole.**

- `SENTS(text)`
- `TOK(line)`
- `slotOf(t, i, li)`
- `bare(w)`
- `COIN`: holds 1, 5, 10, 20, p, n, d, q, h

**Deep freeze: once something is frozen, an attempt to change it stops with an error (the kit runs in strict mode).**


**The kit registry. A piece is one file: KIT.piece(name, { spec, css, init, width, draw, ops, ... }). A piece is frozen the moment it is registered and its name cannot be taken twice, so no later file can change it.**


**A fresh id for things a drawing must name, like a clip path: UID('cg') -> "cg1", "cg2", ...**

- `UID(prefix)`
- `C`: holds sun, orange, forest, soft, lime, cream, sand, tint
- `COL(c)`
- `SVG(w, h, body, cls)`
- `TX(x, y, t, cls, more)`
- `PT(cx, cy, r, deg)`
- `LN(x1, y1, x2, y2, col, w, more)`
- `fnum(v)`
- `fnum4(v)`  a number with no rounding to two places
- `lim(v, a, b)`

**A number the kid will see. Outside what the piece can draw it is refused, never swapped for the nearest one that fits: 48 cookies must not turn into 36. (lim is for the layout.)**

- `fits(v, a, b, what)`
- `list(v)`
- `CARD(c)`  a card can be a picture: "icon:apple"

**A picture placed inside an SVG drawing, a label that may be a picture ("icon:apple"), and the usual pick-by-tapping behaviour.**

- `ICOAT(name, x, y, w)`
- `LAB(t, size)`
- `PICK`: `PICK.tap(s, g, i)`, `PICK.picked(s)`

**Whole-number and fraction arithmetic the pieces share, so every piece that works something out does it the same way.**

- `gcd(a, b)`
- `lcm(a, b)`
- `isPrime(n)`
- `commas(v)`
- `money(cents)`
- `cents(v)`
- `RAT`: `RAT.red(n, d)`, `RAT.parse(t)`, `RAT.text(n, d, mixed)`, `RAT.html(n, d, mixed)`, `RAT.add(a, b)`, `RAT.sub(a, b)`, `RAT.mul(a, b)`, `RAT.div(a, b)`, `RAT.of(v)`, `RAT.str(q)`, `RAT.val(q)`

**Exact fraction arithmetic on [top, bottom] pairs, a fraction read from a number or text, and the equation of a line written from an exact slope and intercept.**

- `LINEEQ(m, b)`

**The biggest square number that divides n, for writing a root in its simplest form: ROOT(72) -> [6, 2], meaning 6√2.**

- `ROOT(n)`
- `SUPS`
- `sup(n)`

**Turns runs of raised characters (², ⁻³) in drawn text into a real raised number, so a raised minus sign draws in the board's own font.**

- `SUPIFY(h)`

**A base with a raised power, as SVG text.**

- `POW(x, y, base, exp, cls)`

**Algebra text: one term, a sum of terms with proper minus signs, and SVG text that can raise a power or lower a base number.**

- `neg(t)`
- `TERM(c, v)`
- `POLY(terms)`
- `RICH(x, y, segs, cls, more)`

**One written term, like "3x", "-x" or "x^2", read into a number and its letters.**

- `ATERM(t)`

**A small coordinate grid (u pixels for one unit) and a curve drawn on it. The curve is clipped to the grid.**

- `AXES(ox, oy, u, xmin, xmax, ymin, ymax, every)`
- `PLOT(ox, oy, u, xmin, xmax, ymin, ymax, f, col, more)`

**An arrow from one point to another.**

- `ARROW(x1, y1, x2, y2, col, w)`

**Anything with boxes that cards are sorted into shares this, so the "sort" kid turn works on all of them.**

- `SORT`: `SORT.state(labels, cards)`, `SORT.drop(s, a)`, `SORT.pool(s)`

**Organizers: boxes in a row that cards drop into.**

- `ORG(dflt, arrows)`

**The organizer look, shared by every piece built on ORG (storymap, tchart), so a lesson that uses only one of them still gets it.**


**Fill-in forms: labelled boxes with blanks, and an optional sentence the piece builds from what is in them.**

- `CAP(t)`
- `LOW1(t)`
- `ENDED(t)`
- `FORM(fields, cols, compose, wide)`

**Pages whose parts can be named and lit up: a letter, a web page, a news story.**

- `NAMED(parts, labels)`

**The kit's own calculator: reads a rule such as "2x + 1" or "sqrt(x) / 3" and returns a function of x. It only does arithmetic; it never runs text as code.**

- `CALC(rule)`

**A number sentence read and tested: "47 − 19 = 28", "3 × 4 > 10", "2x + 1 = 7" with a value for x. Uses the kit's own calculator.**

- `MATHTXT(t)`
- `VALUE(t, x)`
- `HOLDS(text, x)`

**A sentence as words a kid can tap. Words can be lit in a colour, given a small label, or crossed out.**

- `WORDS`: `WORDS.state(text, max)`, `WORDS.idx(s, a, name)`, `WORDS.html(s, cls)`, `WORDS.set(s, L, style)`, `WORDS.tap(s, g, i)`, `WORDS.picked(s)`

**"a" or "an" for the word that follows. The first sound decides, not the first letter: an hour, a unicorn, a one-way street.**

- `AAN(word)`

**A list written out with its commas: "a and b", "a, b, and c".**

- `SERIES(L, joiner, oxford)`

**"Kinds of" pieces: a box for each kind with its name, a small sign and a line that says what it is. Cards are sorted into the kinds.**

- `KBW(n)`  how wide each box is, by how many boxes there are
- `KINDS(name, defs, opt)`
- `KSPEC(what, use, defs, group, sample)`
