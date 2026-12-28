# Sidekick game kit (kit-1)

A game is one JavaScript file. It runs by itself inside a locked frame: no network, no storage,
no links, no access to the page around it. It calls `Sidekick.game({...})` exactly once.
The kit draws the brand, runs the rounds, handles dragging, tapping and the keyboard, gives
hints, keeps score and reports the result. The game supplies the world and the rules.

## The shape of a game

```js
Sidekick.game({
  title: 'Froggy\'s Bridge',        // 3 to 60 characters
  emoji: '🐸',                      // shown on the start card
  premise: 'One or two short sentences that set the mission.',   // 10 to 180 characters
  outro: 'One sentence that says the idea in plain words.',
  rounds: [ /* 2 to 5 guided rounds, then exactly one solo round */ ],
});
```

Each round:

```js
{
  id: 'three-fourths',             // short and unique
  phase: 'guided',                 // 'guided' or 'solo'. The last round is the only solo round.
  say: 'The mission for this round, 34 words or fewer.',
  action: 'Hop!',                  // label on the main button (default "Check")
  scene: 'ocean', height: 80,      // backdrop and stage height in units (40 to 130)
  setup(stage, sk) { /* build the round */ },
  check(stage, sk) { return true; },   // true, false, or { ok: false, mistake: 'tag' }. No side effects.
  solution(stage) { return [ /* steps that win the round */ ]; },
  mistakes: [{                     // the known wrong ways to play this round
    tag: 'adds_the_sides',         // snake_case name of the mistake
    when(stage) { return false; }, // true when the stage shows this mistake
    say: 'What the child sees and what to try. Never "wrong".',   // guided rounds only
    steps(stage) { return [ /* steps that play the mistake */ ]; },
  }],
  hints: ['A nudge.', 'A stronger nudge.'],   // guided rounds: 1 to 3. Solo round: none.
  win: 'One sentence that names what just worked.',   // guided rounds
  onWin(stage, sk) { /* the world celebrates */ },
}
```

Guided rounds let the child explore with help. The solo round is a fresh version with new
numbers or words and no hints, no `win` line, no `autoCheck`, and at least one entry in `mistakes`.
Wrap any fraction in braces to stack it: `'{3/4}'`. All text is plain text.

A round may also define `onMiss(stage, sk, info)`, called after a check that does not win (`info` has `attempts` and
`mistake`, the matched tag or null), and `ready(stage)`: while it returns false the check button stays off.

## The stage

The stage is 100 units wide and `height` units tall. `(0, 0)` is the top left. Sprites, labels
and controls are placed by their center. Zones and blocks are placed by their top left corner.
One unit is about 3.5 px on a small phone and 7.6 px on a tablet, and everything scales with it, so a layout
that fits at one size fits at every size. Anything a child drags or taps must be at least 9.5 units wide and tall.

Layers from back to front: blocks, zones, labels, tracks, controls, sprites. Sprites, zones, labels, blocks and `stage.add` take `z` to change that.

Scenes: `meadow sky kitchen ocean space night desk candy sand forest city paper snow field`.
Colors: `forest lime orange berry cream night sky sun coral mint grape sand white leaf`, or any CSS color.

### Sprites: things

```js
const frog = stage.sprite({ id: 'frog', emoji: '🐸', x: 10, y: 30, size: 10 });
stage.sprite({ id: 'tile1', text: 'ves', size: 5, drag: true, zone: 'pool', kind: 'ending', value: 3, data: { any: 'thing' } });
stage.sprite({ id: 'plank1', shape: 'rect', w: 19, h: 9, color: 'orange', caption: '{1/4}', drag: true, zone: 'pile' });
stage.sprite({ id: 'lamp', emoji: '💡', x: 50, y: 20, size: 10, tap(sprite, sk) { sprite.data.on = !sprite.data.on; } });
```

Looks: `emoji`, `text` (add `plain: true` for bare text), `shape: 'rect' | 'circle'` with `w h color caption`,
or `svg` / `html` with `w h`. Behaviour: `drag: true` (must land in a zone, otherwise it goes back),
`drag: 'free'` (can rest anywhere), `tap(sprite, sk)`. Other options: `zone` (start inside a zone, which
becomes its home), `kind`, `value`, `data`, `label` (spoken name), `z`, `float`, `badge`, `hidden`, `turn` (degrees).

Read: `sprite.id .kind .value .data .x .y .text .emoji .zone` (zone id or null).
Do: `moveTo(x, y)` (animates), `place(zoneId)`, `home()`, `set({ emoji, text, size, value, kind, data })`,
`badge(text)`, `turn(degrees)`, `pop()`, `shake()`, `spin()`, `float()`, `hide()`, `show()`, `lock()`, `remove()`.

### Zones: places things can go

```js
stage.zone({ id: 'plate', x: 10, y: 20, w: 30, h: 22, look: 'plate', label: 'Plate', capacity: 4,
  accepts: 'cookie', layout: 'flow', onDrop(sprite, zone, sk) { /* the world reacts */ } });
```

Options: `look` (`tray plate box basket slot ghost cloud`), `color`, `label`, `labelAt` (`'top'`, `'in'`, or below),
`showLabel: false`, `layout` (`flow row grid stack free`), `align` (`start center end`), `cols`, `rows`, `gap`, `pad`,
`capacity`, `swap: true` (a full zone hands back what it held). `layout: 'stack'` makes an overlapping pile.
Other options: , `accepts` (a kind, a list of kinds, or
`(sprite, zone) => boolean`), `onDrop`, `onReject`.

Read: `zone.sprites` (in order), `zone.count`, `zone.ids`, `zone.has(spriteOrId)`, `zone.kinds()`, `zone.values()`,
`zone.texts()`, `zone.sum(keyOrFn)`, `zone.countOf(kind)`. Do: `zone.setLabel(text)`, `zone.clear()`.

### Controls

```js
stage.stepper({ id: 'hops', x: 50, y: 60, min: 0, max: 12, value: 0, step: 1, format: (v) => v + ' hops' });  // .value  .set(v)
stage.keypad({ id: 'total', x: 80, y: 46, prefix: '$', keys: 'decimal' });   // .value (text)  .number  .set(text)   keys: 'fraction' adds "/"
stage.choice({ id: 'pick', x: 50, y: 60, w: 80, options: ['3', { id: 'b', text: 'four', emoji: '🍎' }] });   // .value  .set(id)
stage.grid({ id: 'mold', x: 50, y: 40, cols: 4, rows: 3, cell: 10, color: 'orange' });   // paint by tapping or sliding
//   .count  .isOn(c, r)  .cells()  .rect() -> { cols, rows, c, r } or null  .rowCount(r)  .colCount(c)  .set(cells, true)  .clear(true)
//   options: emoji, filled: [[c, r]], locked: [[c, r]], paint: false (display only)
const line = stage.track({ id: 'line', x: 10, y: 40, w: 80, min: 0, max: 1, step: 1 / 4, format: (v, i) => i + '/4' });   // .at(value)
stage.marker({ id: 'flag', track: 'line', value: 0, emoji: '🚩' });   // .value  .setValue(v). Snaps to the track's steps.
stage.button({ id: 'pour', text: 'Pour', x: 50, y: 60, onTap(sk, button) { /* ... */ } });   // .taps
```

A keypad is 38 units wide and 58 tall. A stepper is about 40 by 14, wider with long text. A choice chip is at least 11 tall.
Keep controls clear of each other and of anything a child needs to see.

### Scenery, text and custom drawing

```js
stage.label({ id: 'sign', text: 'Berry at {3/4}', x: 50, y: 8, size: 5, card: true });   // .set(text)  .moveTo(x, y)  .hide()  .show()
const water = stage.block({ x: 0, y: 40, w: 100, h: 30, color: 'sky', round: 2 });        // .set({ x, y, w, h, color })  .hide()  .show()
stage.add('<svg viewBox="0 0 10 10">...</svg>', { x: 10, y: 10, w: 20, h: 20, id: 'gear', onTap(sk) {} });   // any SVG or HTML
stage.burst(50, 30, ['⭐', '✨']);   // a little celebration at a point
```

### Reacting

```js
stage.on('change', () => { /* runs after every drag, tap, step, key or paint */ });
sk.after(600, () => {});    sk.every(1000, () => {});    sk.say('A line under the stage.');    sk.confetti();
sk.pick(list)  sk.shuffle(list)  sk.int(1, 6)  sk.rand()  sk.gcd(a, b)  sk.frac(3, 4) // '{3/4}'
Sidekick.pick(list)  Sidekick.shuffle(list)  Sidekick.int(a, b)   // the same helpers, before Sidekick.game(), for fresh numbers
stage.get(id)   stage.all(kind)   stage.H   // height
```

## Steps: how the robot plays

`solution` and each mistake's `steps` return a list of steps. The robot performs them with a real pointer.

```js
{ drag: 'plank1', to: 'bridge' }            { drag: 'coin', toXY: [40, 30] }      { drag: 'plank1', home: true }
{ tap: 'lamp', times: 2 }                   { choose: 'pick', option: 'b' }       { set: 'hops', value: 5 }
{ type: 'total', text: '24' }               { paint: 'mold', cells: [[0, 0], [1, 0]] }   { erase: 'mold', cells: [[0, 0]] }
{ slide: 'flag', value: 0.75 }              { wait: 300 }
```

## Play patterns: `Sidekick.play`

Hand-building every sprite is right for a one-of-a-kind game. For most skills there is a faster and safer way:
`Sidekick.play(spec)` builds a whole game from one of ten tested mechanics. You supply the world, the words, the right
answer and the known slip. The pattern supplies the stage, the live reaction, `check`, `solution` and the mistakes.
It returns exactly what `Sidekick.game` takes, and the robot plays it like any other game.

```js
Sidekick.game(Sidekick.play({
  title: 'Inscribed Is Half', emoji: '🎯',
  premise: 'An angle at the center and one on the circle can stand on the same arc. The one on the circle is half as big.',
  outro: 'An inscribed angle is half the central angle on the same arc.',
  scene: 'paper', kind: 'type', unit: '°',
  hint: 'The angle on the circle is half of the one at the center.', tag: 'inscribed_equals_central',
  rounds: [
    { say: 'The central angle is 100°. Key in the inscribed angle.', fig: { type: 'circle', central: 100, inscribed: true, mark: ['100°', '?'], v: [] },
      ans: 50, trap: 100, why: 'The angle on the circle is half the angle at the center.', win: '100 ÷ 2 = 50°.' },
    { say: 'The inscribed angle is 35°. Key in the central angle.', ans: 70, trap: 35, why: 'The central angle is double.', win: '35 × 2 = 70°.' },
    { say: 'Find the angle by yourself.', alt: [{ q: 'Central angle 140°. Inscribed angle?', ans: 70, trap: 140 }, { q: 'Inscribed angle 40°. Central angle?', ans: 80, trap: 20 }] },
  ],
}));
```

**Game keys**: `title`, `emoji`, `premise`, `outro`, and `rounds` (3 to 6; every round but the last is guided, the last is the
solo round). Any other key (`kind`, `scene`, `hint`, `tag`, `cast`, or a pattern option) is shared by all rounds, and a round
may override it.

**Round keys**: `say` (34 words at most), `win` (guided rounds), `hint` or `hints`, the pattern's content, and the known slip:
`trap` (what a child with the misconception would do), `why` (what the game says when they do it) and `tag` (its name).
`trap2`/`why2`/`tag2` and `trap3` add more. The solo round needs a `trap` and shows no `why`. `alt: [{...}, {...}]` picks one
variant per play, so the solo round is fresh; each variant carries its own `trap`. Optional on any round: `q` (a note card),
`pic` (a line of emoji), `read` (a passage, with `readTitle`; ` / ` breaks a line), `fig` (a still picture: a view with `v: []`),
`cast: '🐸 🪷'` (a strip of characters; `''` for none).

**Scenes**: meadow sky kitchen ocean space night desk candy sand forest city paper snow field.

**Lists** are strings split on spaces, or on `|` when an item has spaces. One item that has spaces needs a trailing bar:
`extra: 'more than|'`. In any text `{3/4}` draws a stacked fraction, `x^2`, `10^{-3}` and `2^(3t)` draw exponents, and a tile
that starts with `~` is a small picture (see below).

The ten kinds, with their content and what a `trap` looks like:

- `sort`: drag cards into bins. `bins: 'A|B'` (2 to 4), `items: ['a1|a2', 'b1|b2']` with one list per bin. Trap: `['card', binIndex]`.
- `row`: put tiles in order. `seq: 'c a t'`, `extra`, `also: [...]` for other accepted orders, `labels`. Trap: another order, or `'reverse'`.
- `fill`: drag a tile into each blank. `rows: [['The dog ___ fast.', 'runs'], ...]` (1 to 5), `extra`. Trap: `[rowIndex, 'tile']`.
- `pick`: tap everything that fits. `yes` and `no` (4 or more in all), or `mark: 'The *dog ran'` to keep the text in order. Trap: `'c'` adds one that does not fit, `'-a'` leaves out one that does.
- `build`: drag pieces onto plates. `pile: [['🍎', value, howMany]]`, `goal: 7` or `[4, 4]`, `plates`, `count`, `unit`, `den`. Trap: a total, or `{sum, count}`.
- `dial`: turn 1 to 3 dials while a view reacts. `dials: [['Label', min, max, step, start, unit]]`, `ans: [3, 4]`, `also`, `view`. Trap: `[4, 3]`, inside the dial range.
- `line`: slide 1 or 2 markers on a number line. `line: [min, max, step, labelEvery]`, `from`, `ans`, `fmt: 'frac:4'`, `marks`. Trap: another spot.
- `paint`: paint squares on a grid. `grid: [cols, rows]` and one of `need: 8`, `rect: [3, 2]`, `cells: [[c, r]]`; `pre` for fixed squares. Trap: the same shape as the target.
- `plot`: tap points on a coordinate grid. `axes: [x0, x1, y0, y1]`, `ans: [[x, y]]`, `given`, `segs`, `curves`, `arrows`, `axis`, `join`. Trap: a list of points.
- `type`: key in a number. `q`, `ans: 43` (also `'3/4'`, `'0.5'` and negatives), `also`, `unit`, `icon`, `view`. Trap: another number.

**Views** (for `dial`'s `view`, `type`'s `view`, or a still `fig`): `text`, `array`, `mix`, `frac`, `tank`, `clock`, `tens`,
`angle`, `bars`, `balance`, `graph`, `groups`, `tape`, `units`, `coins`, `cubes`, `boxplot`, `ngon`, `fillshape`, `table`, `rect`,
`poly`, `circle`, `numline`, `transversal`, `mats`. A few of the options:

- `graph` `{fn: 'line|quad|abs|exp|sqrt|cubic|sin|cos|points|none', pre, pts, ghost, also, regions, shapes, path, dots, axis, win}`. The dials are the function's numbers: slope and intercept for a line.
- `poly` `{pts, sides, angles, names, right, dash}`, `circle` `{r, d, slice, central, inscribed, tangent, semi, quad, mark}`, `angle` `{ref, straight, corner, cross, mark, protractor}`.
- `table` `{rows, head}`, `mats` `{items: ['[1,2;3,4]', '×', '[x;y]']}` where `x`, `y`, `z` show the dial values.
- `bars` `{given, names, cap, tick, stack}` (with `stack` it is a dot plot), `boxplot` `{data, line}`, `tape` `{top, bottom, names}`.

**Picture tiles**: `~pie:1/4` `~bar:2/3` `~sq4:1/4` `~ngon:5` `~tri:e|r|s|i|o` `~quad:sq|rect|rhomb|trap|para|kite` `~circle` `~oval`
`~ang:60` `~clock:7:30` `~arr:3x4` `~dots:7` `~lines:par|perp|x` `~rod:tens:ones` `~sym:heart:v` `~geo:point|line|seg|ray`
`~cells:c,r;c,r` `~ineq:o|c:l|r:label` `~half:a|b:s|d` `~plot:line|quad|abs|exp|sqrt|cubic|sin|cos|tan|recip|log|step:numbers` `~mat:1,2;3,4`.

**What a pattern checks for you.** It refuses, with a plain message, a round that is too tall for the stage (130 units),
has too few pieces to be a real choice, has one right answer among so few that a guess would win, has a trap equal to
the answer, or has a guided round with no hint. Long text is the usual cause of a tall round: keep passages near 25 words,
and in `fill` put the short label in the prompt and the long sentence on the tile.

A pattern is a mechanic, not a game. The world, the mission, the numbers, the words and the slip are still yours to invent,
and the tests in the brief still apply: the skill must be the rule that wins.

### A magnifying glass

`K.loupe(X, { x, y, r, big, zoom, bg, spots: function () { return [{ id, x, y, r, html }] }, look: function (id) {} })` gives the child a real magnifying glass to pick up and hold over things. What lies under it shows big and live. Use it wherever the clue is small: the picture on a coin (Coin Wash), marks on a ruler, a hundredth of a grid. Call `.draw()` in `draw`, and `.show(id, ms)` lets it fly there by itself in a lesson.

### The main button, where the finger already is

A child who has just pressed a key should not have to hunt for the next button at the bottom of the screen. When a world's keys have nothing left to do, put the main button in their place: `X.go([x, y, w, h], 'All aboard!')` in `draw`. It is the same button (Check, then Next), only moved into the picture, so checks and robots work as before, and it stays hidden until the round is ready. `X.go(null)` puts it back under the picture. Goo Run shows it: two gates and "Stop here", then one wide "All aboard!".

### Borrow pieces for your own scene

A game that builds its own scene with `Sidekick.game` can use the shared drawings, effects and touch helpers. Naming `Sidekick.shell.kit` is enough to load them.

```js
const K = Sidekick.shell.kit, { D, P, fx } = K;
// in setup: every P and D piece returns svg text in stage units, so put them in one svg as big as the stage
stage.add('<svg viewBox="0 0 100 80">' + P.water(0, 56, 100, 24) + P.boat(50, 62, 1.6) + D.text(50, 12, '3 + 2', 6) + '</svg>', { x: 0, y: 0, w: 100, h: 80, id: 'sea' });
fx.boom(stage, 'confetti', 50, 30, { n: 20 });     // in onWin
```

- `stage.add` returns the element and puts it on layer 1 (`z` changes that). Layers: `stage.add` 1, zones 2, labels 3, controls 5, sprites 10 and up, so a picture never blocks a finger. To redraw, set the element's `innerHTML` to a new svg.
- `P.boat(x, y, scale)` stands on (x, y), the middle of its bottom edge, and is 16 wide at scale 1. Each piece in the request says its own size. Colors are 6-digit hex (`'#e4572e'`).
- Moods for `P.face`, `P.robot` and `P.monster`: `'happy'`, `'wow'`, `'sad'`, `'chew'`, `'sleep'`.
- `fx.boom` kinds: spark confetti splash smoke star firework ring bubble petal dust ember coin. `fx.weather` kinds: snow rain petals leaves dust embers bubbles fireflies stars confetti.
- Pieces are only pictures. The things a child moves are still `stage.sprite` and `stage.zone`, so the robot can play the game. A sprite can wear a piece: `{ html: '<svg viewBox="-10 -20 20 22">' + P.robot(0, 0, 0.9, '#58c07a', 'happy') + '</svg>' }`.
- A label stays on one line unless it has a `w` (then it wraps to that width). An empty keypad gives `value` `''` and `number` `NaN`.
- `P.jar(x, y, w, h, full, color, lid)`: `full` runs from 0 to 1.
- Fill the whole stage: sky or wall, floor, light, one big character that reacts to every move. Let the picture carry the question, and keep `say` under 14 words (the robot refuses more than 34).
- The `X` in a few kit notes exists only inside a shell. Pieces marked that way are not offered for an own scene.

A complete own scene. Look at how little it says, and how one drawing is made again after every move:

```js
const K = Sidekick.shell.kit, { D, P, fx } = K;
// One picture as big as the stage, drawn again after every move: the boat sinks a little with each crate.
const sea = (n, mood) => '<svg viewBox="0 0 100 96">' + D.rect(0, 0, 100, 60, '#9fdcff', 0) + P.sun(84, 14, 6) + P.cloud(24, 14, 0.9)
  + P.water(0, 56, 100, 40) + P.boat(50, 60 + n * 0.7, 2.6, '#e4572e') + P.robot(16, 57, 0.9, '#58c07a', mood) + '</svg>';
const load = (id, phase, have, want, say, hints) => ({
  id, phase, height: 96, action: 'Set sail!', say, hints, win: have + ' and ' + (want - have) + ' more make ' + want + '. Off it goes!',
  setup(stage) {
    const picture = stage.add(sea(have, 'happy'), { x: 0, y: 0, w: 100, h: 96, id: 'sea' });
    stage.zone({ id: 'deck', x: 28, y: 22, w: 44, h: 24, look: 'box', color: 'sun', label: 'Deck', layout: 'grid', cols: 4, rows: 2, accepts: 'crate' });
    stage.zone({ id: 'dock', x: 2, y: 76, w: 96, h: 14, look: 'tray', color: 'leaf', label: 'Dock', showLabel: false, layout: 'grid', cols: 8, rows: 1, accepts: 'crate' });
    for (let i = 1; i <= have; i++) stage.sprite({ id: 'on' + i, emoji: '📦', size: 10, kind: 'crate', zone: 'deck' });
    for (let i = 1; i <= 7; i++) stage.sprite({ id: 'c' + i, emoji: '📦', size: 10, kind: 'crate', drag: true, zone: 'dock', label: 'crate ' + i });
    stage.on('change', () => { const n = stage.get('deck').count; picture.innerHTML = sea(n, n > want ? 'wow' : 'happy'); });
  },
  check: (stage) => stage.get('deck').count === want,
  onWin(stage) { fx.boom(stage, 'splash', 50, 58, { n: 26 }); fx.boom(stage, 'confetti', 50, 30); },
  solution: () => Array.from({ length: want - have }, (_, i) => ({ drag: 'c' + (i + 1), to: 'deck' })),
  mistakes: [{ tag: 'counts_the_first_one_again', when: (stage) => stage.get('deck').count === want - 1, say: phase === 'guided' ? 'Start at ' + have + ' and count on for each new crate.' : undefined,
    steps: () => Array.from({ length: want - have - 1 }, (_, i) => ({ drag: 'c' + (i + 1), to: 'deck' })) }],
});
Sidekick.game({ title: 'Captain Bolt\'s Crates', emoji: '⛵', premise: 'Captain Bolt sails when the deck holds just enough crates.', outro: 'Start from what is there and count on.', rounds: [
  load('three', 'guided', 2, 5, 'Bolt needs 5 crates. 2 are on deck. Bring the rest!', ['Say 2, then count on: 3, 4, 5.']),
  load('five', 'guided', 3, 7, 'Now 7 crates. 3 are on deck.', ['Start at 3 and count on.']),
  load('solo', 'solo', 4, 8, 'Last trip: 8 crates. 4 are on deck.', undefined) ] });
```

## Game shells: `Sidekick.shell`

A play pattern is one mechanic. A shell is a whole small game: a place, something to do with your hands, a world that
reacts to every move, and a score. `Sidekick.shell(spec)` builds it. You supply the questions, the right answers and the
known slip. The shell supplies the stage, the reactions, `check`, `solution` and the mistakes, and returns exactly what
`Sidekick.game` takes. Each shell is its own file in `kit/shells/`, on top of `core.js`. A game page carries only the shell it names.

```js
Sidekick.game(Sidekick.shell({
  shell: 'shootout',
  title: 'Across the Axis: Penalty Kicks', emoji: '⚽',
  premise: 'Five penalty kicks. Find the distance between the two points, aim at it and beat the keeper.',
  outro: 'Distance across an axis adds the two distances from 0: from −4 to 2 is 4 + 2 = 6.',
  hint: 'How far is each point from the axis between them? Add the two.', tag: 'subtracts_across_zero',
  rounds: [
    { q: 'How far from (−4, 3) to (2, 3)?', ans: 6, trap: 2, why: 'It is 4 to reach 0, then 2 more.', win: 'Goal! 4 + 2 = 6 units.' },
    { q: 'How far from (1, −5) to (1, 3)?', ans: 8, trap: 2, why: 'From −5 up to 0 is 5, then 3 more.', win: 'Goal! 5 + 3 = 8 units.' },
    { alt: [{ q: 'How far from (−6, 2) to (3, 2)?', ans: 9, trap: 3 }, { q: 'How far from (4, −7) to (4, 5)?', ans: 12, trap: 2 }] },
  ],
}));
```

### What every shell understands

The request's `worlds` list the shells that fit this skill, each with its own keys (`howToFill`) and a real example. Every shell also reads these round keys:

- `ask`: what the character on the stage says, the question itself. One or two short sentences, under 70 characters, with the numbers in it. Leave it out and the shell writes its own.
- `say`: the small instruction line at the top. Nearly always leave it out: the shell knows what the hands have to do.
- `why`: the reason, said after the known slip and used in the example. It must be true for that slip and those numbers. `win`: one line after the right answer. `hints`: one to three nudges for a guided round, or once for the whole game.
- `trap`: what a child with the known slip would make (the same kind of value as the answer), and `tag`: the slip's name in snake_case. The trap must never equal the answer.
- `teach`: 2 shows full help, 1 a little, 0 none. Without it, round 1 has 2, round 2 has 1 and the others 0. `teachMe`: up to 3 short lines the example says in this round. They are said over the example's own numbers, so leave numbers out of them.
- The last round is the solo round and may be `{ alt: [round, round] }`: one is picked at random.

A shell writes its own `check`, `solution` and mistakes, so give it only its keys. Any emoji from the example's own theme keys has drawn art; other common ones do too.

<!-- each shell: start -->
**`shootout`: penalty kicks.** Each round is one kick. The answers hang in the goal. The child taps one to aim (the ball
leans, the keeper edges over), then presses Kick. The right answer scores. The keeper always guards `trap`, so the known
slip is saved in front of the child, and `why` is what the game says about it. A scoreboard counts goals scored on the
first kick. Use 3 to 6 rounds; the last is the solo kick and may be `{ alt: [...] }`.

Round keys: `q` (shown above the goal), `ans`, `trap`, `why`, `win`, `say`, `hint` or `hints`, `opts`, `tag`.
Game keys: the usual `title`, `emoji`, `premise`, `outro`, plus `hint` or `hints`, `tag`, `unit` (added after every
answer, such as `' cm'`), `keeper` (an emoji, default `'🐻'`) and `scene` (default `'field'`).
Number answers get their other targets made for them. Word answers need `opts`: at least 2 more in a guided round and
4 more in the solo round, which hangs 6 targets so that a guess rarely scores.

**`kitchen`: order up.** A customer orders an amount. The child picks what to cook, pizza, smoothie or cake, covers that
amount of the dish and presses Serve. The dish changes the food, the words and the picture, never the math: every dish is
`parts` equal parts with `ans` of them covered. Each tap updates the fraction under the dish. A guided serve that misses
shows the ordered amount on top of the child's own dish. A star marks every order that was right the first time.

```js
Sidekick.game(Sidekick.shell({
  shell: 'kitchen', title: 'Order Up: Same Amount', emoji: '🍽️', premise: '...', outro: '...',
  hint: 'Look at the picture on the order. Cover the same amount.', tag: 'adds_same_to_top_and_bottom',
  rounds: [
    { order: [1, 2], parts: 4, ans: 2, trap: 3, why: 'Three fourths is more than one half.', win: 'Just right! One half is two fourths.' },
    { order: [1, 3], parts: 6, ans: 2, trap: 4, why: 'Four sixths is more than one third.' },
    { alt: [{ order: [3, 4], parts: 8, ans: 6, trap: 7 }, { order: [1, 2], parts: 6, ans: 3, trap: 5 }] },
  ],
}));
```

Round keys: `order` `[a, b]` (shown as a fraction and drawn on the order), `parts` (2 to 10), `ans` and `trap` (how many
parts to cover), `why`, `win`, `say`, `hint` or `hints`, `tag`, and `ask` for your own order sentence (then `order` is optional).
Game keys: `dishes` limits what the child may pick, such as `['smoothie']` when only one dish fits the skill; `guests` is a
list of emoji. The solo round needs an answer of 2 parts or more, so one lucky tap cannot win it.

**`rescue`: fire rescue.** A building is on fire and someone waits at every window. Each round is one floor. The child
picks a crew (truck, helicopter or fire boat), solves the floor's problem at a station and presses Spray. The fire goes out
and the firefighter climbs. After the last floor everyone comes down safe. A round names its `station`:

- `ladder`: raise a ladder along a ruler. Keys `min`, `max`, `step` (2 to 12 steps), `ans`, `trap`, `unit`, `ask`.
- `tank`: pump water in, one part a tap. Keys `parts` (2 to 10), `ans`, `trap`, and `order` `[a, b]` or `ask`.
- `hose`: join hose pieces to a length. Keys `pieces` (3 to 6 numbers), `ans`, `trap`, `unit`, `ask`. Both `ans` and `trap`
  must be sums the pieces can make.

```js
{ station: 'ladder', min: 0, max: 40, step: 5, unit: ' feet', ask: 'The ladder is up 25 feet. The fire is 10 feet lower. Where should the ladder be?', ans: 15, trap: 35, why: '...' },
{ station: 'hose', pieces: [7, 5, 9, 12], unit: ' m', ask: 'The hose must reach 20 m. 8 m are out already. Join the rest.', ans: 12, trap: 28, why: '...' },
{ station: 'tank', order: [1, 2], parts: 4, ans: 2, trap: 3, why: '...' },
```

Game keys: `crews` limits the crews the child may pick. The solo round must need at least two taps.

**`clinic`: treat the waiting room.** A line of patients waits. Each round is one patient. The child picks the clinic
(pets, toys or robots), gets the right amount ready at a station and presses All done. The patient gets a sticker and the
next one steps up. A round names its `station`:

- `bottle`: fill a bottle one part a tap. Keys `parts` (2 to 10), `ans`, `trap`, and `order` `[a, b]` or `ask`.
- `tray`: drag things from the jar into the tray. Keys `stock` (3 to 10), `ans`, `trap`, `ask`.
- `scale`: put weights on a scale. Keys `weights` (3 to 6 numbers), `ans`, `trap`, `unit`, `ask`.

Write `{items}` in an `ask` and it becomes treats, spools or bolts to match the clinic. `wards` limits the clinics.
Everything is pretend: no real medicine names, doses or symptoms in any text.

```js
{ station: 'tray', stock: 10, ask: 'This patient gets 2 {items} a day for 4 days. Put them all in the tray.', ans: 8, trap: 6, why: '...' },
{ station: 'scale', weights: [4, 4, 4, 3, 7], unit: ' kg', ask: 'This patient weighs the same as 3 bags of 4 kg.', ans: 12, trap: 7, why: '...' },
```

**`train`: a train trip.** Each round is one stop on the way to the big city. The child picks a train (steam, bullet or
mountain), does the station master's job and presses All aboard. The train puffs on to the next town. A round names its `station`:

- `line`: slide the train along a number line. Keys `min`, `max`, `step` (5 to 24 steps), `from` (where it starts), `ans`, `trap`.
- `load`: drag crates into the wagon to a total. Keys `crates` (3 to 6 numbers), `ans`, `trap`, `unit`.
- `order`: drag the cars onto the track in order. Keys `cars` (3 to 5 labels), `ans` (the right order), `trap` (a wrong order).

Every round needs an `ask`. `trains` limits the trains the child may pick.

```js
{ station: 'line', min: 0, max: 20, step: 1, from: 8, ask: 'The train is at 8. It goes 5 stops forward. Slide it to where it stops.', ans: 13, trap: 12, why: '...' },
{ station: 'order', cars: ['{1/2}', '{1/8}', '{1/4}'], ask: 'Put the cars in order, smallest first.', ans: ['{1/8}', '{1/4}', '{1/2}'], trap: ['{1/2}', '{1/4}', '{1/8}'], why: '...' },
```

**`gallery`: run an art gallery.** A visitor asks for a painting. The child picks the paints (sunset, ocean or garden),
makes it at the easel and presses Show it. A right answer stamps it SOLD and hangs it on the gallery wall. A round names
its `station`:

- `canvas`: paint squares on a grid by tapping or sliding. Keys `cols` (2 to 8), `rows` (2 to 6), `ans`, `trap` (how many squares).
- `mirror`: paint the mirror picture of a pattern. Keys `cols` (even), `rows`, `pattern` (squares on the left half). The
  shell works out the answer, and the slip, which is sliding the pattern across without flipping it.
- `till`: tap coins to make the price. Keys `coins` (3 to 6 numbers), `ans`, `trap`, `unit` (default `'¢'`).

Every round needs an `ask`. `paints` limits the paints the child may pick. `canvas` counts squares; it does not check their shape.

```js
{ station: 'canvas', cols: 6, rows: 5, ask: 'I would like a block 3 squares wide and 4 squares tall. Paint every square in it.', ans: 12, trap: 7, why: '...' },
{ station: 'mirror', cols: 6, rows: 4, pattern: [[0, 0], [1, 0], [0, 1], [2, 3]], ask: 'Paint the mirror picture on the other side of the red line.' },
```

**`drive`: city driver.** The whole stage is a town on a coordinate grid. A passenger names a corner and the child drives
there block by block with an arrow pad, then presses Drop off. Nothing on screen names the car's position, so the child has
to read the grid. Tapping the car swaps it for another. Round keys: `goal` `[x, y]`, `start` (default `[0, 0]`), `size`
(4 to 7 corners a side, default 6), `trap` (default: the goal with its two numbers swapped), `ask`.

**`pitstop`: race day.** The child's car starts last. Every round is a pit stop with two jobs at once: tap the tires to bolt
on, and slide the fuel pump along its gauge. Both must be right, and each good stop gains a place. A miss shakes the job that
is off. Round keys: `tires` (4 to 6 numbers on the rack), `fit` (the ones to bolt on), `fuel`, `tank` `{ min, max, step }`,
`ask` (both jobs), and `trap`: `{ fit: [...] }` or `{ fuel: n }`, the slip on one job while the other is done right. The first stop opens with a watch-first demo (`demo`): a pointing hand does the whole stop once, puts everything back, and then it is the child's turn. Touching anything ends the demo.

```js
{ goal: [3, 1], why: 'That corner is (1, 3). Go 3 across first, then 1 up.' },                                   // drive
{ tires: [3, 6, 12, 18, 2, 1], fit: [6, 12, 18], fuel: 24, trap: { fit: [1, 2, 3, 6] },                             // pitstop
  ask: 'Tires: every multiple of 6.\nFuel: the first multiple of 6 after 20.', why: '...' },
```

**`recycle`: clean-up crew.** A place is covered in litter. Each round a batch of marked pieces rolls in on a belt and the
child drags every one into the bin it belongs in, then presses Haul it away. In a guided round the bins send back only the
pieces that did not belong, so the child fixes those and keeps the rest. A sorted batch removes one piece of litter from the
place and brings back a plant or an animal. Tapping the sign changes the place (park, beach, pond). Round keys: `bins`
(2 or 3 labels), `items` (4 to 8 of `[label, bin number]`, bins count from 0), `trap` `[label, a bin it does not belong in]`, `ask`. `peek: 'pie'` (on a round or the game) adds a Look closer box: help the child can reach for. A fraction piece dropped in it is drawn on a circle with a red line at half. It is not shown in the last round.

**`scale`: mystery chests on a balance.** Every chest holds the same number of coins and the two sides balance. The child can
take a coin off the left, the right or both: both keeps it level, one side tips it. When the chests sit alone, the coins
opposite line up in equal shares. The idea is carried by the picture, not by a line of text: a sign under each pan says what
is on that pan and the equals sign sits on the post between them, so the number sentence is the scale. Take a coin off and
the sign under that pan changes; tip the scale and the equals sign turns into "not equal". The answer is set on a big copy of
the chest (chest = 5, with five coins shown) and the child opens the chest. A miss plays out: the scale shows what would happen
if each chest held that many, and on the signs that number takes the chest's place. On a win the name tag turns into the number
it hid. The unknown fades in: `show: 'box'` (round 1) is a plain chest and the signs draw the chest, `'letter'` (round 2)
drops a name tag with the letter onto the chest while the child watches, `'equation'` (after) has the tag from the start. The
win line never uses the letter before the picture has shown it. In rounds 1 and 2 a hand points at the one thing to tap next. Game key
`letter` (default `'x'`, use `'?'` for young children). Round keys: `boxes` (1 to 3), `extra`, `total`, `trap`, `show`, `ask`.
Example: `{ boxes: 2, extra: 3, total: 11, trap: 7 }` is 2x + 3 = 11. `rboxes` puts chests on the right pan too (x on both sides) and adds a Chest -1 button that takes one chest off both sides. Example: `{ boxes: 3, rboxes: 1, extra: 2, total: 10, trap: 2 }` is 3x + 2 = x + 10.

**`mixer`: the paint shop.** A recipe mixes two paints in a ratio and a sample jar shows the color. The child adds scoops to make
a bigger or smaller pot, and the pot changes color live next to the sample (the difference is exaggerated so a ratio that is
off can be seen). A right pot paints the next panel of the mural. Teaching fades: `teach: 2` shows a ratio table filled in
batch by batch and groups the scoops in batches, `teach: 1` shows only the recipe row and the row to find, then no table
until a miss, when the child's own pot is written into it. Tapping the painter swaps the paints. Round keys: `recipe: [a, b]`,
`make: { a: n }` or `{ b: n }`, `trap` (default: the same amount added to both), `teach`, `ask`. A second job, `pick: [[6, 4], [5, 4], [6, 5]]`, shows three closed tins labeled with their scoops; the child taps the one that will match the sample, and a missed tin is opened next to it. Never the last round.

**`storybook`: a book the child casts.** Three buttons under the picture pick the hero, the friend and the thing they bring, and
every sentence is rewritten with those picks. A line can also be `{ kite: '...', boat: '...' }` to give a different sentence
per thing. Each round is a page. `job: 'find'` (default): tap the sentence that answers the question (`answer` and `trap` are
line numbers; give two each to ask for two sentences). `job: 'word'`: pick the word that finishes `fill`. Game key `level`
(`'early'`, `'middle'`, `'upper'`) sets the print size. A long page gets a smaller picture and then smaller print, and a page
that still cannot fit in the 130-tall stage is refused. The speaker button reads the page aloud where the device can. The
helper bubble, hints and `why` sit outside the page and cannot follow the picks, so there `{hero}` becomes "the hero". The
last page should ask for two sentences out of five so it cannot be guessed. Page keys: `lines`, `ask`, `job`, `answer`, `trap`,
`fill`, `options`, `sky`, `props`, `then`, `miss`, `why`. A third job, `job: 'order'`, is drag and drop: 3 or 4 `events` are cards in a list with a numbered place for each, and the child drags them into story order (write them in the right order; they are shown mixed up; `trap` is an order such as `[1, 0, 2]`); `lines` may be left out so the last page can ask for the whole story from memory. After a miss on a learning page the cards that are in the right place so far turn green; the last page stays neutral. The question sits right under the picture. The story text is one book page: only on a `find` page do its sentences have a bubble in front, because only there are they the things to tap. Game key `cast: false` is for a classic tale with fixed characters, such as a retold public-domain fable: no casting buttons.

**`candy`: the candy shop.** A box holds 10 candies and a case holds 10 boxes. Every round is the same two steps, and the line
next to the candy maker always says which step the child is on. Step 1, pack: with `add: [27, 15]` (two to four numbers) the
orders arrive one after another, each in its own color, and pile up; a tray with 10 candies glows and says "Tap to pack", and
tapping it packs one box. With `take: [52, 37]` a customer's bag shows what they want, Give moves over everything that can go,
and when the loose candies run out the box pile asks to be tapped open into 10 (with no boxes, as in 403 - 156, a case first).
Step 2, count: one dial sits under each pile, tens under the boxes and ones under the loose candies, so the number is read
straight off the piles. There are no Seal or Open buttons, only the piles, Give and one Undo. In round 1 (`teach: 2`) a hand
points at the thing to tap and each pile says what it is worth ("4 boxes = 40"); round 2 keeps the hand and plain counts;
after that the piles are counted only after a miss and the step line stops prompting. A pile holds up to 29. Tapping the
candy maker changes the flavor, and tapping the figure in the top corner changes how the order ships or who the customer is.
Other keys: `trap` (default: the sum with a new ten left out, or the smaller digit taken from the larger in each place).
To re-theme: `flavors: [['berry', '#e8508b', '#ffc4dc'], ...]` (an optional fourth item is an emoji to use as the loose piece,
such as `'🍪'`), `maker`, `customers`, `rides`.

**`bank`: the toy shop.** A piggy bank of dollars, dimes and pennies, and a shop that takes the exact price only. Tapping a pile
pays with one coin and tapping a pile on the counter takes one back. The exchange window breaks a bigger coin into ten of the
next size down and joins ten back into one. Round keys: `have` and `price` in cents (some coin must need breaking), `wallet` to
start with odd coins. `money: 'dollars'` writes amounts as $2.37; a round with a dollar or more always does. A register counts
along in round 1 ("still 7 cents to pay"), shows only the total in round 2, and is blank after that until a miss. Once teaching
has faded the round gets a second part (`left`, default true from round 3): after paying, the child sets how much is left on a row of digit dials. The answer is
the coins still in the piggy bank, and with no list to pick from it cannot be guessed. The counter holds 9 of each coin, so an exact price can be paid only one way. The toys for
every round sit on a shelf; tapping the one being bought turns the shelf to other toys, and tapping the piggy bank swaps the
animal. To re-theme: `toys: [['🪀', 'yo-yo'], ...]`, `banks: ['🐷', ...]`.

**`rocket`: the launch pad.** One fuel tank for each place, ten cells at most in each. A tank that gets its tenth cell drains
into one cell of the tank to its left, like an odometer, so the child watches 9 turn into 0 and the next digit tick up.
`fill: 406` has the child pump fuel in with +1, +10 and +100 until the tanks hold the mission number, which `show` can give in
`'digits'`, `'words'` or `'expanded'` form; `from` starts the tanks part full. `boost: [296, 10]` locks the pumps: the child turns
the gauge under each tank to what it will read after mission control adds or takes out 10 or 100, and then the pump runs so they
see it. A gauge is a plain dial (9 turns to 0, nothing carries), so the carrying is the child's job and the answer cannot be
guessed from a list. `read: 580` fills the tanks and has the child turn the gauges to the number. Tank names show in round 1,
gauges through round 2, then neither until a miss or a launch. Every round flies somewhere new and a countdown runs before
lift-off. Tapping the astronaut swaps the crew and tapping the rocket swaps the ship. Game key `places` (2 or 3 tanks).
To re-theme: `crew`, `ships`, `stops: [['🌙', 'the Moon'], ...]`.

**`movers`: moving day.** Toys travel in boxes of ten and as loose toys. `count: [3, 14]` is a truck with boxes and ten or more
loose toys: the child sets how many toys that is on three digit dials (three, so "314" can be dialled and caught), and Pack 10
puts ten loose toys into a box first. `match: 52` shows a friend's
truck packed the usual way (5 boxes, 2 loose) and gives the child a truck that fits one box fewer (or two, with `cap`), to be
loaded with the same number of toys (4 boxes, 12 loose). Loose toys go on one at a time or ten at a time. Piles are counted on the truck through round 2. After a miss in a match round both loads are
lined up in rows of ten so they can be compared by eye; after a miss in a count round the game packs the ten itself. Tapping the
mover changes the toy and tapping the house changes where the toys are going. A dog chases every truck that drives off.
Game key `friend` (the name on the other truck). To re-theme: `toys: [['ball', 'balls', '#e2543f'], ...]` (an optional fourth item is an emoji to draw the toy with), `homes`.

**`bus`: a double-decker at a bus stop.** Each deck has ten seats in a row, five and five, and the bottom deck fills first, so a
full bottom deck is ten and the riders on top are "and some more". `on: [8, 5]` is 8 riders on the bus and 5 waiting: the child
taps the line and they hop on one at a time, into lit windows. `off: [13, 4]` is 13 riders with 4 ringing the bell: the child
taps the bus and they hop off, top deck first. Then the child prints one ticket for every rider on the ticket machine and
drives off. The number sentence is on the bus: a lit board under the windows reads 8 + 5 = ? and fills in. This shell is built
to feel like a toy, with very little to read: every line is one short sentence and a hand shows the first tap of each kind in
every guided round. Round 1 opens with no question: the child picks the color of the bus, then rings the bell (`play: false`
skips it). That is the only choice, on purpose; more buttons were confusing for young children. A miss plays out: drive off with riders still at the stop and they chase the bus; print too few tickets and
the riders without one light up; too many and the spares fly out. Every stop reached adds a sticker to the route and to the
side of the bus. Teaching fades: round 1 counts each deck and a hand points at the next tap, round 2 calls out only a full
bottom deck, then nothing is counted until a miss. Round keys: `on` or `off` (`[riders, moving]`, never more than 20 riders,
1 to 10 moving), `trap` (the ticket count in the known slip), `teach`, `ask`, `why`. Game keys to re-theme: `stops`
(`[['🦁', 'the zoo'], ...]`), `drivers` (the first is used), `crowds` (lists of ten; the first is used).

**`picnic`: a bug picnic.** Counting and comparing for kindergarten, with very little to read. `count: 7` puts 7 bugs on a
blanket (up to ten are scattered, more stand in rows of five). Tapping a bug counts it: it gets its number, or only a tick once
the teaching has faded, so no bug is counted twice or skipped. The child packs one treat for each bug in the basket with + and
-, and the treats are handed out. `match: [6, 3]` is two blankets: the top one has 6 bugs spread out wide, the child's has 3
packed close, and the child sends bugs in or out until both have the same number. A miss plays out: bugs left without a treat
are sad, a bird takes spare treats, and in a match round the bugs line up one to one so the ones with no partner stand out.
Round 1 opens with one choice, which bug (six to pick from; `play: false` skips it), and picking starts the picnic. Every
picnic adds its treat to the row at the top. A hand shows the first tap of each kind in every guided round. Round keys:
`count` (1 to 20) or `match` (`[bugs, your bugs]`, 1 to 10 each), `trap`. Game keys to re-theme: `bugs` (six), `treats`.

**`stage`: a puppet stage for word problems.** The story is two or three tiny lines, and the child never types a number:
the child acts the story out and the stage at the end is the answer. `acts: [5, 3, -2]` is "5 frogs on stage. 3 come in.
2 go away." The stage opens with 5 puppets; the IN curtain on the left brings one on, the OUT curtain on the right sends one
off. One change is a one-step story, two changes a two-step story. `more: [6, 4]` is "6 frogs, 4 rabbits. How many more
frogs?": two rows of puppets, and the child taps the frogs with no partner so each gets a spotlight. A miss plays out: the
story is performed one puppet at a time and the stage is set back to the start (in the last round it is only set back); in a
`more` round the rows pair off, the pairs fade and the ones left over bounce. Round 1 opens with one choice, which puppet
(`play: false` skips it). Every show that ends well gets a rose in the row at the top. The stage counts its puppets in rounds
1 and 2 only. Round keys: `acts` or `more`, `trap` (acts: the number left on stage in the slip; more: how many get a
spotlight in the slip), `lines` (your own story lines). Keep the last round of an `acts` game at least five puppets away
from its start, so tapping at random does not land on it. Game key to re-theme: `puppets` (`[['🐸', 'frogs'], ...]`, six).

**`eggs`: an egg farm, for division.** The child does not type a quotient. `share: [12, 4]` is 12 eggs for 4 birds: each
bird has a nest, and the child gives every nest the same number of spots with + and -, then the eggs are shared out (division
as sharing). `pack: [12, 3]` is 12 eggs, 3 in a box: the child sets out boxes, then the eggs are packed (division as "how many
groups"). When the eggs do not come out even, `spare: 'nest'` (the default) asks for full boxes only and the rest stay in the
big nest, and `spare: 'box'` says every egg needs a box, so one more is needed. A miss plays out: eggs with nowhere to go are
left out in red, and empty spots or an empty box show. Round 1 opens with one choice, which bird (`play: false` skips it).
Every round hatches a chick in the row at the top. In round 1 the eggs move as the child taps, so the picture is always true;
after that they wait in the big nest until the child says go. Round keys: `share` or `pack` (at most 24 eggs, 2 to 6 birds or
in a box, an answer from 1 to 6), `spare`, `trap`. Game key to re-theme: `birds` (six).

**`garden`: a garden bed, for multiplication.** A bed is rows of plants, so a product can be seen, built and cut in two.
`grow: [3, 4]` is "3 rows of 4": the bed starts as one plant and the child adds rows and plants in a row until it matches. The
bed is the answer and no number is typed. `seeds: [6, 7]` is a bed of 6 rows of 7 holes: the child buys a seed for every hole
by tapping a packet of ten or a single seed (with an undo). A fence button cuts the bed between two rows, and tapping it again
moves it down, so 6 x 7 becomes 5 x 7 and 1 x 7; `fence: 5` puts it there to begin with. A miss plays out: every seed bought
is planted, so empty holes (in red) or spare seeds show, and in a grow round the bed the child made is read back ("1 row of
7"). Round 1 opens with one choice, what to grow (`play: false` skips it). Every bed adds its plant to the row at the top.
Teaching fades: round 1 counts the plants and shows what each fenced part comes to (5 x 7 = 35), round 2 names the parts only
(5 x 7), then nothing is written until a miss. Round keys: `grow` or `seeds` (1 to 6 rows, 1 to 9 in a row), `fence`, `trap`
(grow: `[rows, in a row]` of the bed in the slip; seeds: a number). Game key to re-theme: `plants` (six).

**`choco`: a chocolate workshop, for fractions of a bar.** The game opens with making the chocolate, before any math: scoop
the beans (three taps), grind them (five taps), pick one of four flavors and it pours into a bar (`play: false` skips this).
That bar is the one the fractions are cut from for the whole game. `of: [[3, 4]]` is "Give 3/4 of the bar". `of: [[2, 3],
[3, 4]]` is "3/4 is yours. Give 2/3 of it": the bar is scored into 4 columns, 3 are the child's and one is still in foil, so
2/3 x 3/4 shows up as rows by columns, 6 of 12 pieces. The child cuts the bar into rows with the knife (a second button joins
rows back) and taps the rows to give away. No number is typed, and any cut that shows the same share is right (4 of 6 rows
for 2/3). A miss is read back as a fraction ("That is 2/4. They want 2/3!"). Round 1 says how many rows and pieces are given,
round 2 only the rows, then nothing until a miss. Round keys: `of`, `trap` (`[rows cut, rows given]` in the slip).

**`golf`: mini golf, for angles.** The hole is hidden. `aim: 60` is "Putt at 60°": the putter starts flat at 0° and the child
turns it open with three buttons (10° more, 5° more, 5° back) along a half-circle of marks around the tee, then putts. A
yellow wedge opens as the putter turns, so the angle is a turn the child makes. `turn: [30, 45]` is "Start at 30°. Turn 45°
more": a blue line stays at 30° and the child turns on from there, so the two wedges are parts of one angle. After the putt a
flag pops up where the hole is, and the ball drops in or rolls past it; a miss of 30° or more ends in the pond. From round 3
the half-circle has a second row of numbers running the other way, like a real protractor. Round 1 opens with one choice, the
ball color (`play: false` skips it). Numbers are on every ten in rounds 1 and 2 and on every thirty after that. Round keys:
`aim` or `turn` (multiples of 5), `trap` (the angle putted in the slip).

**`smoothie`: a smoothie bar, for adding fractions.** The game opens with making a smoothie, before any math: pick one of
six fruits and tap the blender four times (`play: false` skips this). `add: [[1, 2], [1, 3]]` is "1/2 and 1/3 cup. How
full?": two pours go into one tall jug, one on top of the other. The jug has a ruler the child re-rules with two buttons
(halves, thirds ... twelfths) and a clip that slides up and down the marks. The answer is where the clip sits, at the top of
the smoothie; nothing is typed, and any marks that land on the top are right (3/6 for 1/2). In rounds 1 and 2 the pours are
already in the jug, so the child hunts for marks that land on the top, which is what a common bottom number is. From round 3
the jug is empty: the child sets the marks and the clip first, then pours to find out (`see` on a round overrides this). A
miss plays out: the smoothie rises above or below the clip. Round keys: `add` (sum of 1 or less, common bottom number of 12
or less), `trap` (`[marks, clip]` in the slip), `see`.

**`shapes`: a pegboard and a stretchy band.** The child makes shape pets: tap pegs and the band stretches round them in the
order tapped; tap a peg again to take it out. A robot asks for a pet by its properties and the child builds one. `want: {
sides: 4, right: 4, equal: true, tilt: true }` is four same sides, four square corners, standing on a corner. Any shape with
those properties is right, wherever it sits and whatever its size. Each round also needs a `sample` (one right answer, as
`[col, row]` pegs on the 6 by 5 board) and a `trap` (the shape in the slip); the shell checks both when the game loads. A
miss plays out: the robot says what it counted ("0 square corners! I want 4.") and its count stays on screen. A finished pet
fills in, gets eyes and a smile. Round 1 opens with free play: pick a band color and stretch it round three pegs (`play:
false` skips it). Round 1 counts sides and square corners as the child builds and marks the square corners; round 2 counts
sides only.

**`vote`: a pet election, for graphs.** Three kinds of pet vote, mixed together in a crowd, and the child builds the bar
graph: one bar for each kind, raised and lowered a square at a time with a + and - under it. The graph is the answer. `votes:
[5, 3, 7]` is how many of each voted (1 to 10). `scale: 2` makes each square worth two votes, with the side of the graph
counting by twos. Round 1 opens with ringing a bell three times; each ring brings one kind of pet running in (`play: false`
skips it). A miss plays out: the pets line up by kind and the robot reads out the first bar that is off ("🐶 got 4. Your bar
says 8."). The winner of each vote gets a crown and joins the row at the top. Round 1 has the crowd already lined up and the
bars say what they are worth; round 2 mixes the crowd; after that the bars say nothing until a miss. Round keys: `votes`,
`scale`, `trap` (three bar heights). Game key to re-theme: `pets` (sets of three).

**`fence`: a farm pen, for perimeter and area.** The same pen is measured two ways, so the game makes them two different things
to buy. `around: [4, 3]` is "Fence it in!": one fence piece for each step round the outside. `inside: [4, 3]` is "Grass for the
whole pen!": one square of grass for each square inside. The child buys in tens and ones with an undo, then the pieces are
laid. A miss plays out: too few fence pieces leave red gaps and the animals run out; too few grass squares leave bare ground.
Round 1 opens with picking an animal and herding three of them into the pen (`play: false` skips it). Round 1 labels all four
sides, later rounds two; the squares are drawn in rounds 1 and 2 only. Round keys: `around` or `inside` (`[wide, tall]`, up to
8 by 5), `trap`. Game key to re-theme: `animals` (six).

**`hills`: a mountain road, for rounding.** The road is a number line with a valley at every ten (or hundred) and a hilltop
halfway between. `roll: 47` parks a car at 47; `to: 100` puts the valleys at the hundreds. The child taps the valley the car
will roll to, a flag goes up there, and "Let go!" rolls the car to where it really ends. A number exactly on a hilltop rolls
forward. Five valleys are shown, so a blind guess is right one time in five. Round 1 opens with picking a car and revving it
three times (`play: false` skips it). Round 1 draws the hills and numbers the hilltops, round 2 draws the hills, and after
that the road is in fog and looks flat until the car rolls. Round keys: `roll`, `to`, `trap` (one of the valleys shown; the
shell lists them if the trap is not among them).

**`tank`: an aquarium, for volume.** A tank is cubes of water in layers, drawn so three sides show. `room: 24` asks the child
to build a tank that holds 24 cubes with three pairs of buttons (wide, deep, tall); any tank that holds 24 is right, and
`tall: 2` fixes the height. `count: [4, 2, 3]` shows a full tank and the child buys water for it in tens and ones; a Lift
button pulls the layers apart so the hidden cubes show. A miss reads the built tank back (2 x 3 x 2 = 12), or pours the
water so the top layer stays dry or it spills. Round 1 opens with picking a sea animal and feeding it three times
(`play: false` skips it). Round 1 writes the three numbers and their product, round 2 the three numbers, then nothing.
Round keys: `room` (and `tall`) or `count`, `trap` (`[wide, deep, tall]` for `room`, a number for `count`). Game key to
re-theme: `fish` (six).

**`snail`: a garden path from 0 to 1, for decimals.** `go: 0.35` asks the child to move a racer to 0.35 with a big hop (0.1)
and a small step (0.01); a lens over the path shows the tenth the racer is in, cut into ten small steps, and
`show: 'fraction'` writes the target as 35/100. `race: [0.5, 0.25, 0.4, 0.09]` gives four racers a number card each: the
child gives the prize to one, then the race is run and every racer slides as far as its number (`ends: true` asks for first
place, then last place). A game is all path rounds or all race rounds. On a miss a leaf pops up at the real spot, or the
race is run and the cards are read in hundredths. Round 1 opens with picking a racer and waking it, or picking a prize and
ringing the bell (`play: false` skips it). Round 1 numbers every tenth and reads the racer's spot out, round 2 numbers the
tenths, then only 0, 0.5 and 1 are written. Round keys: `go` (and `show`) or `race` (and `ends`), `trap` (a number for
`go`, which racer for `race`). Use `ends: true` on a race game's last round so one lucky tap is not enough.

**`stickers`: a sticker shop, for multiplying by one digit.** `sheets: [4, 23]` draws four sheets of 23 as strips of ten and
singles (and squares of a hundred), and the child packs a box with enough for all of them. Ten singles snap into a strip
and ten strips into a hundred, so regrouping happens in the picture. With `parts: true` nothing snaps and each pile has to
be right by itself (4 lots of 20 and 4 lots of 3, shown as 80 + 12), then the piles join on a win. A miss shares the box
over the sheets: too few leaves a sheet with holes. Round 1 opens with picking a sticker and peeling three
(`play: false` skips it). Round 1 writes each sheet's number and the parts (4 x 20, 4 x 3), round 2 each sheet's number,
then nothing. Round keys: `sheets` (`[2 to 6, 11 to 399]`, product up to 999), `parts`, `trap` (a number). With `parts`,
keep sheets times tens and sheets times ones at 20 or less.

**`zap`: a grow and shrink lab, for times and divide by 10, 100, 1000.** A pet wears a size tag, and its digits sit in place
value slots from thousands to thousandths with the point fixed. `start: 3.2, times: 10` (or `divide: 100`) asks the child
to slide every digit left or right, then zap. Every round has a reason: a `times` round puts a cookie on a high shelf the
pet must grow to reach, a `divide` round a tiny house it must shrink to fit. The pet takes the size the child made, so a
slide the wrong way shrinks a pet that should grow and one slide too many makes it bonk. `show: 'power'` writes 100 as 10².
Zeros that hold a place are drawn in the empty slots. Round 1 opens with picking a pet and tapping a lamp three times
(`play: false` skips it). Round 1 names the slots and resizes the pet while the digits slide, round 2 names the slots,
then nothing. Round keys: `start` (up to 3 digits), `times` or `divide`, `show`, `trap` (the start with its digits slid
another way; it has to fit the slots). Use 1000 on the last round.

**`munch`: a picky muncher, for naming shapes.** The muncher's bib shows the one shape it eats (`eat`: `tri`, `sq`, `rect`,
`circ`, `hex`; a solid `cube`, `cone`, `cyl`, `ball`; or a family, `flat` or `solid`) and `menu` lists 6 to 8 plates, each
a shape plus any of `small`, `turn`, `thin`, or one of the look-alikes `open` (three sides that do not close) and `curvy`
(curved sides). The child taps every plate that matches and feeds it; all of them and no others must be picked, so there
is no single lucky tap. `name: true` hides the bib behind a "?" so the muncher asks by name only (tapping the bib peeks,
and a miss shows it). A miss spits back what it does not eat with the reason, or points at a plate that was left ("A
turned triangle is still a triangle!"). The muncher grows with every meal it gets first try. Round 1 opens with picking
a muncher and tickling it (`play: false` skips it). A hand points at the next plate in round 1 and at the first plate in
round 2. Round keys: `eat`, `menu`, `name`, `trap` (the plates picked in the slip, counted from 1). Leave squares off a
rectangle menu.

**`blanket`: a nap room, for measuring length with units.** A very long pet lies on a mat 12 blocks wide. `long: 6` makes it
6 blocks long; the child lays blocks from nose to tail and a blanket as long as the blocks is laid on the pet from its
nose. `shift: 3` moves the pet 3 blocks in from the edge while the row still starts at the edge, so the child slides the
row to the nose first. `loose: true` makes the blocks land apart, so too few seem to reach the tail until a squish button
pushes them together. A miss lays the blanket: too short and the tail sticks out, too long and it drags, loose blocks give
strips with cold spots. Every snug pet has a dream that joins the row at the top. Round 1 opens with picking a pet and
rocking it to sleep (`play: false` skips it). Blocks are numbered in rounds 1 and 2. Round keys: `long`, `shift`, `loose`,
`trap` (how many blocks the slip lays with the row left at the edge; with `loose`, how many loose blocks reach the tail).

**No robot voice.** `S.shell.kit.speak(text)` is silent and speaker buttons are hidden unless `Sidekick.shell.voice = true`. Games talk with words, pictures, music and
short signals, so never write a line that must be heard. With the voice on, `speak` reads a line with the device's own voice.
`S.shell.kit.ear(stage, say)` puts a speaker button on the ask card that reads the current line again. `munch` and
`blanket` use both, because their players are in kindergarten and Grade 1, and so do the reading shells of the
December batch (`ear: true` in a shell built on `build` puts the speaker button on the ask card). Keep kid-facing text free of the word the
language check bans for learning ("gap"): say "space" or "spot".

All four of these shells cheer a run of first-try rounds ("3 in a row!") with `S.shell.kit.streak` and `cheer`, and read their
theme lists with `S.shell.kit.themed`, which falls back to the shell's own list when a game's list is not usable.

**The December batch: 36 shells on one frame.** Every shell below is a few lines of drawing and rules on top of
`S.shell.kit.build(name, spec, cfg)` in `shells/core.js`. The frame does the parts that were copied from shell to shell
before: 3 to 6 rounds with the last one solo (`{ alt: [...] }` picks one variant), teaching that fades (`teach` 2, 1, 0),
the opening choice and play step of round 1 (`play: false` skips it), the ask card with its host, the hand, the row of
stickers, the cheer for a run of first-try rounds, and the robot's solution and known-slip steps. A shell supplies `read`
(check one round's keys), `scene` (draw it, react to a miss and a win), `steps`, `check` and `trap`. Each shell file
opens with a comment that lists every key with examples; the paragraphs here are a summary.

**Worlds with their own look.** More than a hundred newer shells paint their own place and people; `shells/WORLDS.md` lists them all. When one fits the
skill, the request carries it under `worlds`, with `howToFill` (its keys, examples and limits) and a finished `example`. Prefer it over a new design:
keep `shell`, write 3 to 6 fresh rounds with this child's kind of numbers, a real or silly reason for every sum, and the known slip as `trap`.

**Every shell game teaches.** It opens with "Watch one first!": a hand plays one example and shows the how-to line. After two misses in a round it says "Let's do
one together": the hand plays a round of the same kind with other numbers, with 2 or 3 short lines, and then the child's own round comes back with help on. Nothing in
it is counted. A shell brings its own lines (`lesson` and `how` in its `build` config); a game can give better ones for a round or for the whole game with
`teachMe: ['The whole bar is $80. One tenth is $8.', '20% is 2 of those: $16.']`. Without either, the round's first hint is used.

**Lesson shells** (`frosting`, `wheel`, `snip`, `jelly`, `corners`) teach an idea before they ask about it. `frosting` does it with
the hands: slice, pull, lay the squares. In the other four the play step is a short picture lesson made with `S.shell.kit.watch(X, captions)`: one caption per picture, a fixed Next button,
and the last tap starts the round. Round 1 then has the child redo the idea by hand with one or two tool keys (cut and
line up, roll, snip and slide, pour, tear) before filling in a number with `S.shell.kit.dial`. Round 2 keeps a live
picture, later rounds show it only after a miss. From round 2 on a 🎬 key on the ask card shows the lesson again, one
picture a tap. Every number pad has one line under it that says what its keys do
(`S.shell.kit.padNote`, which `dial` adds by itself). Circle answers are the number in front of π.

**The look** (`shells/look.js`, `shells/art.json`) is shared by every shell and needs nothing from a game. A shell gets
one line in `WORLDS`: `sky or wall | surface | how high the surface starts | three props | instrument | key`. From that
line it gets a painted scene, a shelf or horizon of props, a drawn helper with three faces (chosen from the host emoji),
a sign at the top that shows the round's `say` one sentence at a time (tap it for the next one, read aloud), dashed
sticker slots and a sound button. Emoji in a shell are swapped for drawn pictures from `art.json` (Fluent Emoji by
Microsoft, MIT licence); `frame.py` puts only the pictures a game can show into its page. A new emoji needs a new entry
in `art.json`, otherwise the plain emoji shows. Sounds are made in the browser: `sound('pop' | 'tick' | 'ding' | 'no' |
'yes' | 'toot' | 'chop')`, on the world's own instrument, plus one action sound per world for the big button (`FX`).

**Hands on the picture.** `S.shell.kit.touch(stage, o)` lets a child drag, swipe or tap a part of the picture. It presses
the shell's own keys, so the rules and the robot stay as they are, and the keys stay on screen for a child who cannot
drag. `S.shell.kit.tape(X, y, o)` makes the green number sign slide (every number pad has it). Older shells have one
line each in `HANDS` in `look.js`.

**`reader`.** Robot Reader, for capital letters and punctuation. A sentence sits on word cards. Tap a word to give it a
big first letter (or take it away). Tap the little card after a word to put a mark there. Then the reader reads the
sentence exactly as it is written: with no stop it runs out of breath, a period on a question sounds flat. Round keys:
want, start, marks, trap, teach, ask, why, win, say, hint or hints, tag.

**`news`.** Headline Desk, for main idea and the details that back it. The child runs a kid newspaper. A short article
is on the page. The child BUILDS the headline from two rows of chips: who or what the article is about, and what it says
about that. With `facts`, the child also pins the fact cards that back the headline up and leaves the rest. Round keys:
story (2 to 4 sentences), topic (3), about (3), main, facts (4), fits, trap, teach, ask, why, win, say, hint, tag.

**`wordlab`.** Word Lab, for prefixes and suffixes. A word machine holds a root word. The child snaps a word part on the
front, on the end, or both, to build the word a creature asks for by its meaning. Round keys: root, pre (up to 3 parts),
suf (up to 3 parts), means, want, trap, teach, ask, why, win, say, hint, tag.

**`burger`.** Paragraph Burger, for writing that hangs together. The top bun is the main sentence: an opinion, or a
topic. The child taps the sentence cards that belong under it (reasons for the opinion, or facts about the topic) and
each one becomes a filling. Cards that do not belong stay off. Then the burger is served. Round keys: top, cards (5 or
6), fits (2 to 4), trap, kind ('reasons' or 'facts': the word used in the lines), teach, ask, why, win, say, hint or
hints, tag.

**`comic`.** Comic Cutter, for telling events in order. The panels of a little comic are mixed up on the table. The
child taps them one by one into the strip (First, Next, Then, Last). Tapping a panel in the strip sends it back. Then
the comic is played in the child's order. Round keys: panels (3 or 4), mix, trap, teach, ask, why, win, say, hint or
hints, tag.

**`wordtrain`.** Word Train, for sounds and letters. A train has one car for each letter of a short word. The child
hears the word (and sees its picture), then taps letter tiles to load the cars, left to right. Tapping a car unloads it.
Round keys: word (3 or 4 letters), pic, tiles (5 or 6 letters), from, trap (same length), teach, ask, why, win, say,
hint, tag.

**`feelings`.** Feelings HQ, for reading how a character feels. A few lines tell what happened to a character. The child
sets the feelings desk to how the character feels (two arrows flip through feelings) and taps the lines that show it.
Round keys: who, name, parts (3 or 4 lines), feel, clues, feels, trap, teach, ask, why, win, say, hint, tag.

**`casefile`.** Case Board, for answering from what the text says. A small mystery, three suspects and four notes. The
child taps the suspect and pins the notes that prove it. Notes that are true but prove nothing stay off the board. Round
keys: q, suspects (3), who, notes (4), clues, trap, teach, ask, why, win, say, hint or hints, tag.

**`ladybug`.** Ladybug Spots, for the parts of a number. A ladybug wants a number of spots in all, shared over two
wings. Round keys: whole (2 to 10) and part, or split (2 to 10); trap; teach, ask, why, win, say, hint or hints, tag.

**`hotel`.** Hotel Elevator, for tens and ones. A hotel has ten floors with ten rooms on each: rooms 0 to 99, a hundred
chart. A bellhop carries a snack. The elevator goes up or down a floor (ten rooms), a step down the hall is one. Round
keys: to, or from and add; trap (a room that is not the answer); teach, ask, why, win, say, hint, tag.

**`duel`.** Digit Duel, for place value and comparing numbers. A rival shows a number. The child holds digit cards and
lays them into slots to make a number that beats it. The rival's number is always the second best that the cards can
make, so only the best order wins. Round keys: cards (2 to 4 digits from 1 to 9, all different), slots, goal ('big' or
'small'), trap, teach, ask, why, win, say, hint or hints, tag.

**`blockzoo`.** Block Zoo, for putting shapes together. A block animal has an empty tummy made of squares. The child
fills it with shape blocks, one tap at a time: a square block fills a square, and two triangle blocks fill a square. A
block that has no room bounces off. The animal comes alive only when there are no holes left. Round keys: hole (1 to 6
squares), with ('tri', 'sq' or 'mix'), trap, teach, ask, why, win, say, hint or hints, tag.

**`frog`.** Frog Hops, for multiples and factors. Lily pads are numbered along a pond. A frog starts at 0 and takes
equal jumps. A fly sits on one pad. Round keys: fly (up to 40) with hops or jump (2 to 10); or meet ([a, b], first
shared pad up to 40); trap; teach, ask, why, win, say, hint or hints, tag.

**`lemonade`.** Lemonade Stand, for word problems told in pictures. A customer's order is shown as things with price
tags. The child rings up what it costs on the till, in tens and ones. With `paid`, the customer hands over a bill and
the child rings up the change. Round keys: order (1 or 2 lines of [how many 1 to 8, price 1 to 9]), paid, trap, teach,
ask, why, win, say, hint, tag.

**`pizza`.** Pizza Party, for fractions as sharing. Pizzas at the top, friends below. Three jobs: Round keys: share ([1
to 5 pizzas, 2 to 8 friends]); or eat ([friends up to 10, a, b] with a whole-number answer up to 10); or feed ([1 to 5
pizzas, 2 to 8 slices], answer up to 16); trap; teach, ask, why, win, say, hint, tag.

**`mirror`.** Mirror Maze, for symmetry, lines and angles. Three jobs in a hall of light: Round keys: wing (2 to 4 rows
of 2 or 3 tiles) and trap (rows); or beam, fixed (a multiple of 15) and trap (angle); teach, ask, why, win, say, hint or
hints, tag.

**`machine`.** Mystery Machine, for rules and patterns. A machine follows a hidden rule (times something, then plus
something). The child feeds it numbers and watches what comes out: each feed adds a row to a table. Then: Round keys:
rule ([times 1 to 9, plus 0 to 9]), feeds (3 or 4 numbers), q (with an answer up to 99) or find: 'rule'; trap; teach,
ask, why, win, say, hint or hints, tag.

**`junk`.** Space Junk Sort, for sorting and counting groups. A little robot holds one piece of space junk at a time.
Every piece has a shape and a color. The child taps the bin it belongs in, by the rule on the bins. Round keys: items (5
to 9, each 'shape color' with shape star, ring, bolt or cube and color red, blue, green or yellow, plus an optional
'big'), by, most, trap, teach, ask, why, win, say, hint or hints, tag.

**`dragon`.** Dragon Daycare, for measuring with a ruler and showing lengths on a line plot. Round keys: long (up to 10)
with start and step; or plot (5 to 8 lengths from 1 to 8); trap; teach, ask, why, win, say, hint or hints, tag.

**`wand`.** Wand Shop, for adding and subtracting decimals. It is the first day at magic school and there is a supply
list. The child pays with three kinds of coin: a gold 1, a silver 0.1 and a copper 0.01. Round keys: buy (1 or 2 prices
up to 9.99), paid, trap, teach, ask, why, win, say, hint or hints, tag.

**`heist`.** Museum Heist, for the order of operations. A goofy crew is sneaking a painting BACK into the museum. The
hall is an expression and every operation sign is a laser gate. Tapping a gate does that operation right away and the
hall gets shorter. The vault opens only if the last number left is the true value, so the gates have to be opened in the
right order: inside the brackets first, then times and divide, then plus and minus, left to right. Round keys: expr (2
or 3 operations, whole-number steps), trap, teach, ask, why, win, say, hint or hints, tag.

**`tiny`.** Tiny House, for "times as big" and scale. Tiny people live under the floor and copy the things of the big
house, some number of times smaller. Round keys: real (up to 30) and scale, with an answer up to 20; or tiny and scale,
with an answer up to 99; trap; teach, ask, why, win, say, hint or hints, tag.

**`balloon`.** Hot Air Balloon, for adding and subtracting negative numbers. The balloon floats over a canyon: the cliff
top is 0, the sky is above 0 and the canyon is below 0. A puff of heat is +1 and a sandbag is −1. The child can put
either one in or take either one out, and the balloon moves one step with every tap: Round keys: heat and bags (0 to 9
each: where the balloon starts), op ('+' or '−') and n (−9 to 9, not 0), or zero: true, or gust (one or two pushes from
−9 to 9); trap; teach, ask, why, win, say, hint or hints, tag.

**`lunchbox`.** Mystery Lunchbox, for expressions with a letter. Every lunchbox hides the same number of cookies, and
that number is called x. Loose cookies sit next to the boxes, so "3 boxes and 2 cookies" is 3x + 2. Round keys: boxes (1
to 6), loose (0 to 9) and x (2 to 9); or trays (1 to 3 pairs) with an optional times (2 to 4); trap; teach, ask, why,
win, say, hint or hints, tag.

**`ramp`.** Skate Ramp, for slope as "up for every 1 over". A skater wants to roll up to a platform. The child builds
one ramp piece: for every 1 step over, how far up? The ramp is that piece again and again. Round keys: to [over, up]
(over 1 to 9, up 1 to 8), from [over, up] (optional), trap; the steepness and the trap must be a multiple of 0.5 up to
8; teach, ask, why, win, say, hint or hints, tag.

**`towers`.** Level the Towers, for the mean as a fair share and the median as the middle one. Round keys: towers (3 to
6 heights from 0 to 9 with a whole-number mean) and trap; or line (3, 5 or 7 different heights from 1 to 9, not already
in order); teach, ask, why, win, say, hint or hints, tag.

**`giftwrap`.** Gift Wrap, for surface area. A box has to be wrapped and paper is sold by the square. The child dials
how many squares to buy: enough for all six faces and none left over. Round keys: box [long, wide, tall] (1 to 6 each,
needing up to 99 squares), trap; teach, ask, why, win, say, hint or hints, tag.

**`toys`.** Back in Place, for slides, turns and flips. The toys came alive and have to be back on their outlines before
the door opens. The child moves one toy with six keys: left, right, up, down, a quarter turn to the right and a flip
(left side to right side). Round keys: shape, at, moves, trap, rule; teach, ask, why, win, say, hint or hints, tag.

**`zip`.** Zip Line Rescue, for the Pythagorean theorem. An animal is stuck on top of a tower. A zip line runs from the
top to a landing pad on the ground, so the tower, the ground and the rope make a right triangle. Give two of the three
and the child dials the third: Round keys: two of tower, far, rope (they must make a right triangle with whole sides up
to 20), trap; teach, ask, why, win, say, hint or hints, tag.

**`frosting`.** Frosting Factory, a lesson shell for the area of a circle (and, for mixed games, the way round its
edge). Round keys: r (1 to 9) or d (2 to 18, even), edge, trap; teach, ask, why, win, say, hint or hints, tag.

**`wheel`.** Paint Roller Road, a lesson shell for the way round a circle (circumference). A wheel with wet paint on its
rim rolls along a road: one full turn paints a stripe exactly as long as the way round the wheel. Answers are the number
in front of π. Round keys: d or r (with turns 1 to 5), or stripe with find ('r' or 'd') and turns; trap; teach, ask,
why, win, say, hint or hints, tag.

**`snip`.** Quilt Shop, a lesson shell for the area of a parallelogram and of a triangle. Cloth is sold by the square
and every patch lies on squared paper. The child dials how many squares of cloth the patch takes. Round keys: para
[base, height] with lean (1 to 4), or tri [base, height] with peak (0 to base + 3); side (a label for the slanted side);
trap; teach, ask, why, win, say, hint or hints, tag.

**`jelly`.** Jelly Tower, a lesson shell for volume as base × height. A jelly mold has the same shape all the way up, so
the jelly in it is one layer (as big as the base) times the number of layers. That holds for any base: a rectangle, a
triangle, an odd shape, or a circle. Round keys: tall (1 to 9) with one of base [long, wide], area, tri [base, height]
or cyl (radius); across; trap; teach, ask, why, win, say, hint or hints, tag.

**`corners`.** Corner Tear, a lesson shell for the angles of a triangle. Tear the three corners off any paper triangle,
put them point to point, and they make a straight line: 180 degrees. So when two corners are known, the third is
whatever is left of the straight line. Round keys: two [left, right], right, or iso; big, small; trap (all multiples of
5); teach, ask, why, win, say, hint or hints, tag.

**`socks`.** Laundry Day, for odd and even. Things come out of the wash and go on the line in PAIRS. Round keys: socks
(3 to 19) or twins (an even number from 4 to 20); trap (twins only); teach, ask, why, win, say, hint or hints, tag.

**`vending`.** Snack Machine, for what a function is. A machine WORKS when every button gives exactly one snack. Two
buttons may give the same snack. One button wired to two snacks jams: the machine cannot choose. Round keys: pairs (3 to
8 pairs [x, y] with x and y from 0 to 4, at most two y for one x, and one y shared by two x), table or graph (true),
teach, ask, why, win, say, hint or hints, tag.

### What each shell can host

A shell is a mechanic, not a topic. Pick the shell by what the child's hands should be doing, then write rounds for the
skill. "Proven" means a reference game in `data/games/shells/` passes the robot on that skill.

| Shell | The mechanic underneath | Math it can host | Proven on |
|---|---|---|---|
| `dispatcher` | number line: start, jump, landing (forward or back) | elapsed time, adding and subtracting on a number line, skip-counting, miles, cents | 3.MD.A.1-3 (time), 2.NBT.A.2-2 (count by tens) |
| `oven` | set the difference between two shown values | elapsed time, subtraction with regrouping, missing addends, temperature, weight | 3.MD.A.1-2 (time), 3.NBT.A.2-2 (3-digit subtraction) |
| `deli` | cut or measure on a ruler where the object need not start at 0 | length in whole, half and quarter units, tenths, centimeters, fractions on a number line | 2.MD.A.1-2 (whole inches), 3.MD.B.4-1 (half inches) |
| `recycle` | sort a batch of labels into 2 or 3 bins | any sorting rule: more or less than half, even or odd, shapes, bigger or smaller, true or false | 4.NF.A.2-2 |
| `pitstop` | pick every number that fits a rule, and set one value | multiples, factors, even and odd, primes, rounding, any rule plus a computed number | 4.OA.B.4-2 |
| `drive` | move on a grid to a named point | coordinates, directions, distance on a grid | 5.G.A.2-1 |
| `gallery` | paint a grid, mirror a pattern, or make a total from coins | area, arrays, symmetry, money | 3.MD.C.7-1 |
| `train` | number line jumps, loading to a total, ordering | sums and differences as jumps, totals, ordering numbers | 2.MD.B.6-2 |
| `clinic` | fill, share out on trays, or weigh | equal groups, multiplication and division, fractions of an amount | 3.OA.A.3-1 |
| `rescue` | extend, fill or aim by an amount | comparing and measuring lengths, capacity | 2.MD.B.5-1 |
| `kitchen` | split a dish into parts and serve some | equivalent fractions, comparing fractions | 3.NF.A.3-2 |
| `shootout` | pick the right spot on a plane | reflections, points in four quadrants | 6.NS.C.8-2 |
| `scale` | keep two sides balanced to find a hidden amount | unknown addends, one-step and two-step equations, what a variable is, variables on both sides, equal expressions | 1.OA.D.8-1, 6.EE.B.7-1, 7.EE.B.4-1, 8.EE.C.7-2 |
| `mixer` | make a bigger or smaller batch in the same proportion | equivalent ratios, ratio tables, scaling a recipe, unit rates | 6.RP.A.3-1 |
| `storybook` | read a page and point at the words that answer | key details, character feelings, inference with evidence, retelling in order, the lesson of a fable, central message, word meaning in context, information texts | RL.K.1-1, RL.K.2-2, RL.2.2-2, RL.3.3-1, RL.4.1-2 |
| `candy` | trade ten of one size for one of the next, then write the number | adding and subtracting with regrouping to 999, three or four addends, subtracting across zeros; with new labels: decimals (tenths and hundredths) | 2.NBT.B.5-1, 2.NBT.B.5-2, 2.NBT.B.6-1, 2.NBT.B.7-2 |
| `bank` | make an exact amount from pieces of three sizes, breaking a bigger piece when needed | counting coins, exact change, money in dollars and cents, subtracting across zeros; decimals to hundredths | 2.MD.C.8-2, 2.MD.C.8-3 |
| `rocket` | build, read or change a number one place at a time, with roll-over | hundreds, tens and ones, zero as a placeholder, word and expanded form, 10 or 100 more or less, counting across a hundred | 2.NBT.A.1-4, 2.NBT.B.8-1 |
| `movers` | show the same amount packed two ways, or name an amount packed an odd way | ten ones are one ten, composing a ten, teen numbers, the idea under borrowing | 1.NBT.C.4-3, 1.NBT.B.2-1 |
| `bus` | move things on and off one at a time and count what is there now | add-to and take-from stories, adding and subtracting within 20, making ten, subtracting back through ten, counting on | K.OA.A.2-1, 1.OA.C.6-2, 1.OA.C.6-4 |
| `picnic` | mark each thing once and make that many, or make two groups the same | counting objects to 20, one-to-one counting, the last number is how many, comparing groups by matching, more and fewer, one more and one fewer | K.CC.B.5-2, K.CC.B.5-1, K.CC.C.6-1 |
| `stage` | act a tiny story out, or spotlight what has no partner | add-to and take-from stories, two-step stories, how many more and how many fewer, start or change unknown with your own `lines` | 1.OA.A.1-1, 2.OA.A.1-2, 1.OA.A.1-3 |
| `eggs` | deal a pile into equal groups, by setting the group size or the number of groups | division as sharing, division as how many groups, remainders and what a story needs from them, unknown factors, equal groups | 3.OA.A.2-1, 3.OA.A.2-2, 4.OA.A.3-2 |
| `garden` | build an array to order, or count one by buying tens and ones, with a fence to split it | products as equal groups and arrays, multiplication facts, the distributive property, the commutative property, arrays in grade 2 | 3.OA.A.1-1, 3.OA.C.7-2, 3.OA.B.5-3 |
| `choco` | cut a whole into equal rows and hand some over, with part of it marked off | unit fractions, a/b as a copies of 1/b, equivalent fractions, a fraction of a fraction, area with fraction sides | 3.NF.A.1-2, 5.NF.B.4-1 |
| `golf` | turn to an angle on a protractor and see where it sends you | making and measuring angles, reading the right protractor scale, angles that add, acute, right and obtuse | 4.MD.C.6-1, 4.MD.C.7-1 |
| `smoothie` | stack two amounts in a jug and find marks that land on the top | adding fractions with like and unlike bottom numbers, common denominators, equivalent fractions, estimating a sum | 4.NF.B.3-1, 5.NF.A.1-2 |
| `shapes` | build a shape on pegs to match a list of properties | sides and corners, triangles to hexagons, rectangles, squares and rhombuses, right angles, shapes in any position | 2.G.A.1-2, 3.G.A.1-1 |
| `vote` | sort a mixed crowd into bars on a graph | picture and bar graphs, scaled graphs, sorting data into categories, how many more from a graph | 2.MD.D.10-1, 3.MD.B.3-1 |
| `fence` | buy exactly enough to go round a rectangle, or to cover it | perimeter, area by counting squares, area as rows times columns, telling perimeter from area | 3.MD.D.8-1, 3.MD.C.7-2 |
| `hills` | guess which of five marks a point is nearest to, then watch | rounding to the nearest ten or hundred, the halfway point, benchmarks on a number line, estimating | 3.NBT.A.1-2, 3.NBT.A.1-1 |
| `tank` | build a box of unit cubes with a given volume, or count the cubes in one | volume as unit cubes, V = l x w x h, layers, cubes hidden inside a solid | 5.MD.C.5-1, 5.MD.C.3-2 |
| `snail` | move to a decimal on a 0 to 1 line, or pick the greatest of four decimals and watch | tenths and hundredths, decimals on a number line, fractions with 10 or 100 as decimals, comparing and ordering decimals | 4.NF.C.6-2, 4.NF.C.6-1, 4.NF.C.7-1 |
| `stickers` | build n lots of a 2 or 3 digit number from hundreds, tens and ones | multiplying by one digit with place value, regrouping, partial products | 4.NBT.B.5-1, 4.NBT.B.5-3 |
| `zap` | shift a number's digits left or right across a fixed decimal point | multiplying and dividing by 10, 100, 1000, powers of ten, a digit is worth 10 times the place to its right | 5.NBT.A.2-2, 5.NBT.A.2-3 |
| `munch` | pick every item of a kind from a mixed set of drawn shapes | naming shapes at any size or turn, flat and solid shapes, naming solids, defining attributes, closed and open figures | K.G.A.2-1, K.G.A.2-2, 1.G.A.1-1, K.G.A.3-1 |
| `blanket` | lay unit blocks along an object, with or without lining up the start | measuring with non-standard units, lining up ends, comparing lengths | 1.MD.A.2-2, K.MD.A.2-1, 1.MD.A.2-1 |
| `reader` | mark up a sentence word by word and hear it read back | capital letters, end marks, commas in a list, telling a statement from a question | L.K.2-1, L.1.2-3, L.1.2-2 |
| `news` | build a headline from a topic chip and an about chip, then pin the facts that back it | main topic, main idea and key details, summarizing an information text | RI.3.2-2, RI.1.2-1 |
| `wordlab` | build a word from parts to match a meaning | prefixes, suffixes, base words, word meaning from word parts | L.3.4-2, L.2.4-2 |
| `burger` | pick every card that supports a statement and leave the rest | reasons for an opinion, staying on topic, topic sentence and details | W.3.1-2, W.2.2-1 |
| `comic` | put pictures in order and watch the story play as laid | sequencing a narrative, beginning, middle and end, cause and effect | W.1.3-1, W.K.3-1 |
| `wordtrain` | build or change a word one sound at a time | swapping a sound, blending sounds, spelling short words | RF.K.2-5, RF.1.3-2 |
| `feelings` | set a label and mark the lines that prove it | character feelings, how characters respond to events, evidence in a story | RL.1.4-1, RL.2.3-1 |
| `casefile` | pick an answer and pin only the evidence for it | key details, who, what, where and why questions, citing evidence | RL.3.1-1, RL.1.1-1 |
| `ladybug` | split or complete a total across two parts | making ten, number pairs, decomposing a number in more than one way, missing addends | K.OA.A.3-2, 1.OA.D.8-1, K.OA.A.4-2 |
| `hotel` | move on a hundred chart by tens and ones | ten more and ten less, adding tens, adding two-digit numbers, finding a number on a hundred chart | 1.NBT.C.4-2, 1.NBT.B.2-4, 1.NBT.C.5-1 |
| `duel` | arrange digit cards into a number that beats another | comparing two- and three-digit numbers, the value of a digit by its place | 2.NBT.A.4-1, 1.NBT.B.3-1 |
| `blockzoo` | fill an outline with smaller shapes, one tap at a time | composing shapes, two triangles make a square, filling an outline with no holes | K.G.B.6-2, K.G.B.6-1 |
| `frog` | set a jump size or a number of equal jumps on a number line | unknown factors, division as repeated jumps, multiples, least common multiple | 3.OA.A.4-2, 3.OA.A.4-1, 3.OA.B.6-1, 6.NS.B.4-2 |
| `lemonade` | work out a total from equal groups and ring it up in tens and ones | equal-groups word problems, two-step word problems, change from a bill | 3.OA.A.3-1, 3.OA.D.8-1 |
| `pizza` | cut wholes into equal parts and deal the parts out | fractions as division, a whole number times a unit fraction, dividing a whole number by a unit fraction | 5.NF.B.3-1, 4.NF.B.4-3, 5.NF.B.7-2, 5.NF.B.3-2 |
| `mirror` | finish a mirror picture, or turn a line to an angle | lines of symmetry, right, acute and obtuse angles, parallel and perpendicular lines | 4.G.A.1-2, 4.G.A.3-1, 4.G.A.1-3 |
| `machine` | feed a machine numbers, watch what comes out, then state or build its rule | number patterns and rules, input and output tables, y = mx + b from a table | 6.EE.C.9-2, 4.OA.C.5-3 |
| `junk` | sort things one at a time into bins by one attribute, then compare the bins | sorting and classifying, keeping to one rule, counting categories, which has most | K.MD.B.3-1, K.MD.B.3-3 |
| `dragon` | read a length off a ruler that need not start at 0, or plot lengths | measuring in inches and half inches, line plots | 2.MD.D.9-2, 3.MD.B.4-1, 2.MD.A.1-2 |
| `wand` | pay an exact decimal amount with coins worth 1, 0.1 and 0.01 | adding and subtracting decimals, lining up the decimal point, change from a whole number | 6.NS.B.3-1, 5.NBT.B.7-1 |
| `heist` | do the operations of an expression in an order of your choosing and see what it makes | order of operations, brackets, evaluating expressions | 5.OA.A.1-2, 6.EE.A.2-4 |
| `tiny` | make something a number of times as long, or as short | "times as many" comparisons, scale drawings, scale factor | 7.G.A.1-1, 4.OA.A.1-1 |
| `balloon` | put in or take out +1s and -1s and watch a vertical number line | adding and subtracting integers, subtracting a negative, opposites make zero | 7.NS.A.1-1, 7.NS.A.1-2, 7.NS.A.1-5, 7.NS.A.1-3 |
| `lunchbox` | count boxes (x) and loose ones apart, or open the boxes | evaluating expressions, combining like terms, the distributive property | 6.EE.A.3-2, 6.EE.A.2-3, 6.EE.A.3-1 |
| `ramp` | set "up for every 1 over" and watch the line it makes | constant of proportionality, unit rate, slope from two points | 7.RP.A.2-2, 8.F.B.4-1 |
| `towers` | move a level line until what is above fills what is below; or order then take the middle | mean as a fair share, median | 5.MD.B.2-2, 6.SP.A.3-3, 6.SP.B.5-3 |
| `giftwrap` | buy unit squares to cover every face of a box | surface area, nets of prisms, faces that cannot be seen | 6.G.A.4-2, 7.G.B.6-3 |
| `toys` | slide, turn and flip a shape on a grid onto an outline | translations by a rule, rotations, reflections, congruence by rigid motions | 8.G.A.3-1, 8.G.A.2-1 |
| `zip` | dial the third side of a right triangle | the Pythagorean theorem: hypotenuse or a leg | 8.G.B.7-1 |
| `frosting` | slice a cookie and lay radius squares on it, then stretch one square of frosting (or a candy rope) to the right size and pour | area of a circle, circumference, telling the two formulas apart | 7.G.B.4-2, 7.G.B.4-3 |
| `wheel` | roll a wheel and measure the stripe it paints | circumference from diameter or radius, several turns, working back to the radius | 7.G.B.4-1 |
| `snip` | cut and move a shape into one whose area you know | area of parallelograms, triangles and right triangles | 6.G.A.1-1, 6.G.A.1-3, 6.G.A.1-2 |
| `jelly` | stack equal layers on a base of any shape | V = l x w x h, V = B x h, triangular prisms, cylinders | 5.MD.C.5-2, 5.MD.C.5-1, 8.G.C.9-1 |
| `corners` | put the known angles on a straight line and find the opening that is left | triangle angle sum, right and isosceles triangles, unknown angles | 7.G.B.5-2, 8.G.A.5-1 |
| `socks` | hang things up in pairs and say what the line shows, or deal them out to two twins | odd and even by pairing, an even number as two equal addends, doubles | 2.OA.C.3-1, 2.OA.C.3-2 |
| `vending` | try the inputs of a mapping and remove pairs until every input has exactly one output | what a function is, functions and non-functions as mappings, tables and graphs, the vertical line test | 8.F.A.1-1, 8.F.A.1-2 |
| `clocktower` | read or set an analog clock | hour, half hour, five minutes, to the minute. Clocks only. | 2.MD.C.7-1 |
| `dayline` | choose an hour in the AM or PM half of a day | AM and PM only | 2.MD.C.7-2 |

**Teaching in round 1.** Shells that draw their own teaching take `teach: 2 | 1 | 0` on a round (default 2, 1, 0, 0...):
`dispatcher`, `oven`, `deli`, `drive`, `candy`, `bank`, `rocket`, `movers`, and `clocktower` (`teach: true`, plus `read` rounds). `pitstop` plays a watch-first demo on its first stop, and `recycle` has a Look closer box (`peek: 'pie'`). The other shells are driven by
their text, so teach there by giving round 1 and 2 a `say` that works one example ("Half of 8 is 4, so 3 out of 8 is less
than half"). Help should fade: full in round 1, lighter in round 2, gone after that, back only after a miss.

**`clocktower`: set the town clock.** Every shop has an opening time and the town clock has stopped. The child sets the big
clock with one tap per hand: tap a number for the short hand, then a number for the long hand (the hand buttons let them go
back). Nothing on screen writes the clock's time in digits. A right time rings the bell and opens that shop. Teaching is
built in: a round with `teach` (the default for the first two rounds) shows a ring of minute numbers around the face and
counts along as a hand moves, and a round with `read: true` shows the time and asks the child to pick which time the clock
says. A guided miss brings the minute ring back. Tapping the paint repaints the clock; tapping the bell rings it. Round
keys: `time`, `trap`, `start` (default `'12:00'`), `fine: true` for one-minute nudges, `read`, `options`, `teach`, `ask`.

**`dispatcher`: run the station.** A number line with a start, a jump and a landing. The child drags the train along it. Two
jobs: find where it lands (the default), or find where it started (`find: 'leaves'` or `'start'`). `kind: 'time'` (default)
uses clock times in 5-minute spaces with a sign on each hour: keys `leaves` or `arrives`, `trip`. `kind: 'number'` uses plain
numbers: keys `start` or `end`, `jump`, `step`, with a sign on every tenth space and `words { from, by, to, unit }` for the
board. Teaching fades: `teach: 2` (round 1) draws a bar behind the train and counts the stretch, `teach: 1` (round 2) draws
the bar without the number, then nothing until a miss. Tapping the hut swaps the train. Other keys: `to`, `trap` (the jump
made in the slip, default one space short), `span`, `ask`.

**`deli`: the sub shop.** A number line with an object on it that need not start at 0. A customer orders a length and the
child drags the knife along the ruler to cut it. A round with `measure: true` turns it around: the child picks how long a
piece is. Teaching fades: `teach: 2` (round 1) measures the piece live as the knife moves, with every inch numbered,
`teach: 1` (round 2) points an arrow at where the sub starts and keeps the bar without numbers, then nothing until a miss.
`step` can be 1, 0.5, 0.25 or 0.1 (with game key `decimal: true` to write 1.5, not 1½), so the same shell does whole
inches, halves and quarters, tenths and centimeters. The toppings are real and each customer has a favorite. Round keys:
`length`, `from`, `measure`, `options`, `trap`, `end`, `unit`, `teach`, `ask`. Game keys: `max`, `step`, `unit`, `decimal`.

**`dayline`: plan the day.** The day is two rows of round hour buttons, AM (12, 1 ... 11 from midnight) and PM (12, 1 ... 11
from noon). The child taps one hour. Only one button is ever lit, so tapping another one, on either row, moves the choice
and a miss is always easy to fix. The sky and the kid's day follow the choice: asleep, alarm, breakfast, school, lunch,
play, dinner, bath, story. Only round 1 says AM or PM in the question (`tell`); after that the child decides. Noon
(`'12:00 PM'`) and midnight (`'12:00 AM'`) can be asked. Tapping the kid swaps who the day belongs to. Round keys: `what`,
`icon`, `at` (`'7:00 AM'`, on the hour), `tell`, `trap` (default the same clock time in the other half), `ask`.
Example: `{ what: 'Lunch', icon: '🥪', at: '12:00 PM' }`.

**`oven`: bake by the dial.** "How far from this to that." Two dials show a start and a target, the child sets the difference,
and a third dial runs forward by that much and stops next to the target. `kind: 'time'` (default) uses clocks and minutes:
keys `in`, `out`. `kind: 'number'` uses plain numbers: keys `from`, `to`, with `steps` for the button sizes (default
`[1, 10, 100]`) and `words { a, b, unit, low, high }`. Teaching fades (time): `teach: 2` writes the times and lays a strip
between the clocks with every 5-minute jump numbered, `teach: 1` keeps the strip without numbers, then the hands have to be
read. Default `trap`: for time, the times subtracted like plain numbers; for number, the smaller digit taken from the larger
in each place. Tapping the bake changes what is baking.

```js
{ time: '3:10', trap: '3:50', why: 'The long hand on the 10 means 50 minutes.' },   // clocktower
{ find: 'leaves', arrives: '4:10', trip: 30, to: 'Sandy Bay' },                     // dispatcher
{ in: '2:50', out: '3:30' },                                                        // oven
```

```js
{ bins: ['Less than {1/2}', 'More than {1/2}'], items: [['{3/8}', 0], ['{4/7}', 1], ['{2/5}', 0], ['{5/8}', 1]],
  trap: ['{4/7}', 0], why: 'Half of 7 is 3 and a half. Four is more than that.' },
```

A shell is a game loop, not a skill. It fits any skill where the child chooses one answer and one slip is common. The
skill must still be the rule that wins: the question has to need the idea, and `trap` has to be the real slip.

<!-- each shell: end -->

## What the robot proves before anyone plays

1. The game starts, and every round opens without an error.
2. No round is already solved before the child does anything.
3. Playing `solution` wins every round, and a clean run ends with the solo round right on the first try.
4. Playing each mistake's `steps` makes its own `when` true, does not win, and reports its `tag`.
5. Random play cannot win the solo round more than a third of the time.
6. Nothing is cut off, overlapping or too small on a phone or a tablet.
7. No network request, no navigation, no script error.

## Not available inside the frame

`fetch`, `XMLHttpRequest`, `WebSocket`, `import`, `eval`, `new Function`, cookies and storage, `location`, `navigator`,
`postMessage`, `parent`, `alert`, links, forms, text inputs, `setInterval` (use `sk.every`), endless loops, and any URL.
Game CSS (optional) may not use `url()`, `@import` or `position: fixed`.
