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
stage.keypad({ id: 'total', x: 80, y: 46, ask: 'Type the total', prefix: '$', keys: 'decimal' });   // .value (text)  .number  .set(text)   keys: 'fraction' adds "/"
stage.choice({ id: 'pick', x: 50, y: 60, w: 80, options: ['3', { id: 'b', text: 'four', emoji: '🍎' }] });   // .value  .set(id)
stage.grid({ id: 'mold', x: 50, y: 40, cols: 4, rows: 3, cell: 10, color: 'orange' });   // paint by tapping or sliding
//   .count  .isOn(c, r)  .cells()  .rect() -> { cols, rows, c, r } or null  .rowCount(r)  .colCount(c)  .set(cells, true)  .clear(true)
//   options: emoji, filled: [[c, r]], locked: [[c, r]], paint: false (display only)
const line = stage.track({ id: 'line', x: 10, y: 40, w: 80, min: 0, max: 1, step: 1 / 4, format: (v, i) => i + '/4' });   // .at(value)
stage.marker({ id: 'flag', track: 'line', value: 0, emoji: '🚩' });   // .value  .setValue(v). Snaps to the track's steps.
stage.button({ id: 'pour', text: 'Pour', x: 50, y: 60, onTap(sk, button) { /* ... */ } });   // .taps
```

Every keypad needs `ask`: what to type, in a few words that start with "Type" ("Type the total"). It stands above the box, so keep it under 8 words, and under 20 letters to fit on one line.
A keypad is 38 units wide and 60 tall. A stepper is about 40 by 14, wider with long text. A choice chip is at least 11 tall.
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
variant per play, and another one on a second play, so the solo round is fresh; each variant carries its own `trap`. Optional on any round: `q` (a note card),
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
- The last round is the solo round and should be `{ alt: [round, round, round] }`: the first play gets one of them, and the opening example and a second play use the others (see "Fresh puzzles"). Write three or more, each the same kind of round with other numbers and another answer than every round above.

A shell writes its own `check`, `solution` and mistakes, so give it only its keys. Any emoji from the example's own theme keys has drawn art; other common ones do too.

<!-- each shell: start -->
**`shootout`: penalty kicks.** Each round is one kick. The ball lies on one point of a grid line and the goal pops up on
the second. The child walks a pair of boots from the ball along the line, one square is one pace, and every pace sprays
a bit of line, yellow up to 0 and blue after it. Kick! flies exactly that far. The keeper stands where `trap` lands, so
the known slip drops into the gloves in front of the child. The goal shows in round 1, only the grid in round 2, and
from round 3 on there is fog until a miss. Use 3 to 6 rounds; the last is the solo kick and may be `{ alt: [...] }`.

Round keys: `from` and `to` (points from −12 to 12 that share one coordinate, at most 18 paces apart; the answer and the
slip make themselves), `trap` (another slip, in paces), `ask`, `why`, `win`, `say`, `hint` or `hints`, `tag`, `teach`.
Any other short question takes `q`, `ans` and `trap`: 4 answers hang in the goal (6 in the solo round) and the child
pulls the ball toward one. Number answers get their other targets made for them. Word answers need `opts`: at least 2
more in a guided round and 4 more in the solo round. A `q` with two points in it, such as `'How far from (−4, 3) to (2,
3)?'`, is walked like `from` and `to`. Game keys: the usual `title`, `emoji`, `premise`, `outro`, plus `hint` or
`hints`, `tag`, `unit` (added after every answer, such as `' cm'`), `keeper` (an emoji, default somebody in a bear
suit), `balls` (six emoji) and `play` (`false`: no warm-up).

**`kitchen`: order up.** A guest wants to toast a snack with their own hot breath, and the order says how much of the
dish must be hot. A finger lays hot peppers on the pizza slices, frosts the cake or fills the glass with hot sauce, then
Serve. The guest gulps it down and breathes fire: the more of the dish was hot, the longer the flame, and the snack
stands at exactly the fraction on the order. Too little leaves it cold, too much burns it. The dishes take turns. The
dish changes the food and the picture, never the math: every dish is `parts` equal parts with `ans` of them covered. In
round 1 the coals under the snack light up with every part, through round 2 the picture of the order is filled in, then
only its cuts show until a miss.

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
parts to cover), `teach`, `why`, `win`, `say`, `hint` or `hints`, `tag`, and `ask` for your own order sentence, or one
for each dish (then `order` is optional). Game keys: `dishes` limits the dishes, such as `['smoothie']` when only one
fits the skill; `guests` is a list of emoji and `snacks` has six. The solo round needs an answer of 2 parts or more, so
one lucky tap cannot win it.

**`rescue`: fire rescue.** Hiccup the baby dragon has the hiccups, every hic lights a little fire, and he hides behind
one of the windows of a tall house. The only cure is a drink of water. The child picks a ride, works out the right
height or length at a station, sets it by hand and sprays. At the right window Hiccup drinks; anywhere else somebody in
the tub gets very wet. A round names its `station`:

- `ladder`: pull a ladder up or down along a ruler. Keys `min`, `max`, `step` (2 to 12 steps), `from` (where it starts, default
  `min`), `ans`, `trap`, `unit`, `ask`.
- `tank`: pull a rubber duck up and the water in the tank follows. Keys `parts` (2 to 10), `ans`, `trap`, and `order` `[a, b]` or `ask`.
- `hose`: lay hose pieces end to end until they reach. Keys `pieces` (3 to 6 numbers), `out` (hose that lies there already),
  `ans`, `trap`, `unit`, `ask`. Both `ans` and `trap` must be sums the pieces can make.

```js
{ station: 'ladder', min: 0, max: 40, step: 5, from: 25, unit: ' feet', ask: 'The ladder is up 25 feet. The fire is 10 feet lower. Where should the ladder be?', ans: 15, trap: 35, why: '...' },
{ station: 'hose', pieces: [7, 5, 9, 12], out: 8, unit: ' m', ask: 'The hose must reach 20 m. 8 m are out already. Lay the rest.', ans: 12, trap: 28, why: '...' },
{ station: 'tank', order: [1, 2], parts: 4, ans: 2, trap: 3, why: '...' },
```

Game keys: `crews` limits the rides the child may pick (`'truck'`, `'helicopter'`, `'boat'`, `'elephant'`, `'bike'`,
`'ufo'`). In the solo round `ans` must be at least two steps from the start, and no single hose piece may equal it.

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

**`drive`: city driver.** The whole stage is a town on a coordinate grid. A passenger names a corner by its two numbers.
The child puts a finger on the taxi, steers it along the streets and presses Drop off. The road behind it is painted,
blue for every block across and pink for every block up, so (3, 1) is seen as 3 blue and 1 pink. At the right corner a
house lights up; at any other the passenger steps out into something else. Round 1 counts "3 across, 1 up" while the
taxi drives, round 2 shows only the pair, then only the street signs. Round keys: `goal` `[x, y]`, `start` (default `[0,
0]`), `size` (4 to 7 corners a side, default 6), `trap` (default: the goal with its two numbers swapped), `teach`,
`ask`. Game key `signs` (six emoji for the roof of the taxi).

**`pitstop`: race day.** The child's car starts last. Every round is a pit stop: roll on every tire that fits the rule,
and each one makes the car a piece longer. A round with `fuel` has a second job: pull the jack, the car drops, and the
child fills the fuel pipe, a number line. A tire that does not belong goes flat, a car with too little fuel stops after
a meter, and each good stop gains a place. Round keys: `tires` (4 to 6 different numbers on the rack), `fit` (some of
them, the ones to roll on), `fuel` (leave it out for tires only), `tank` `{ min, max, step }` (default 0 to 30 by 1),
`unit`, `by` (6 for multiples of 6: every tire shows how many sixes are in it), `ask` (a line for each job), `tell`
(what a tutor says before the tires, before the fuel and at the end), `teach`, and `trap`: `{ fit: [...] }` or `{ fuel:
n }`, the slip on one job while the other is done right. `demo` is not needed any more: every game opens with an
example. Game key `drivers` (six emoji).

```js
{ goal: [3, 1], why: 'That corner is (1, 3). Go 3 across first, then 1 up.' },                                   // drive
{ tires: [3, 6, 12, 18, 2, 1], fit: [6, 12, 18], by: 6, fuel: 24, trap: { fit: [1, 2, 3, 6] },                      // pitstop
  ask: 'Tires: every multiple of 6.\nFuel: the first multiple of 6 after 20.', why: '...' },
```

**`recycle`: clean-up crew.** The picnic is over and the bins are hungry: every lid is a mouth. Marked pieces lie on the
blanket and the child carries every one into the bin it belongs in, then presses Munch! The bins eat piece by piece and
spit back only what did not belong, so the child fixes those and keeps the rest. A fed bin burps a seed: a bit of litter
is gone and a plant or an animal comes back. Tapping the sign changes the place (park, beach, pond). A fraction piece is
a round dish of leftovers with its number on the lid; in round 1 the dishes are open, so the slices can be seen. Round
keys: `bins` (2 or 3 labels), `items` (4 to 8 of `[label, bin number]`, bins count from 0), `trap` `[label, a bin it
does not belong in]`, `teach`, `ask`. `peek: 'pie'` (on a round or the game) adds a plate with a red line at half: put a
dish on it and its slices are laid round, one by one. It is not there in the last round until a miss. Game key `hats`
(six emoji).

**`scale`: mystery chests on a balance.** Every chest holds the same number of coins and the two sides balance, with a
crab at tea on top of the beam. The child lifts coins off a pan, one by one or a whole string in one pull: take from one
side and the beam swings, take the same from the other and it is level again. What was lifted lies on the sand under its
pan (−3 and −3). When the chests are alone and there is more than one, a stroke with a pirate sword cuts the coins into
one share for each chest. Then the big chest at the bottom opens and the finger lays the coins that are in one chest. A
miss plays out: every chest holds what the child said, the beam goes down with a bang and the captain takes a bath. The
number sentence is the scale: a sign under each pan says what lies on it, and the equals sign on the post turns into
"not equal" when it tips. The unknown fades in: `show: 'box'` (round 1) draws the chest on the signs, `'letter'` (round
2) drops a name tag with the letter onto the chest while the child watches, `'equation'` (after) has the tag from the
start. Round keys: `boxes` (1 to 3), `extra` (0 to 10), `total` (2 to 20), `rboxes` (chests on the right pan too, 0 to 2
and fewer than `boxes`), `trap`, `show`, `teach`, `ask`. The answer is a whole number. Game keys `letter` (default
`'x'`, use `'?'` for young children), `sky`, `cakes` (six emoji). Examples: `{ boxes: 2, extra: 3, total: 11, trap: 7 }`
is 2x + 3 = 11, and `{ boxes: 3, rboxes: 1, extra: 2, total: 10, trap: 2 }` is 3x + 2 = x + 10.

**`mixer`: the paint shop.** Norman the chameleon is one color, made from a recipe of two paints, and wants to vanish.
The child lifts a can and tips it over the glass pot (one glug is one scoop) to make a bigger or smaller pot, stirs with
a finger and paints the wall. The right mix hides Norman; a mix that is off leaves the chameleon in plain sight.
Finished walls stay. Teaching fades: `teach: 2` shows a place for every drop, batch by batch, `teach: 1` rings every
full batch, then nothing until a miss. Round keys: `recipe: [a, b]`, `make: { a: n }` or `{ b: n }`, `trap` (scoops of
the other paint; default: the same amount added to both), `teach`, `ask`. Scoops are 1 to 16. A second job, `pick: [[6,
4], [5, 4], [6, 5]]`, shows three closed tins with their scoops on them: a tin that is lifted lines its drops up in
batches, and the one with the ratio of the recipe goes on the wall (`trap` is then the number of a tin). Never the last
round. Game key `hats` (six emoji).

**`storybook`: a book the child casts.** Three buttons under the picture pick the hero, the friend and the thing they bring, and
every sentence is rewritten with those picks. A line can also be `{ kite: '...', boat: '...' }` to give a different sentence
per thing. Each round is a page. `job: 'find'` (default): tap the sentence that answers the question (`answer` and `trap` are
line numbers; give two each to ask for two sentences). `job: 'word'`: pick the word that finishes `fill`. Game key `level`
(`'early'`, `'middle'`, `'upper'`) sets the print size. A long page gets a smaller picture and then smaller print, and a page
that still cannot fit in the 130-tall stage is refused. The speaker button reads the page aloud where the device can. The
helper bubble, hints and `why` sit outside the page and cannot follow the picks, so there `{hero}` becomes "the hero". The
last page should ask for two sentences out of five so it cannot be guessed. Page keys: `lines`, `ask`, `job`, `answer`, `trap`,
`fill`, `options`, `sky`, `props`, `then`, `miss`, `why`. A third job, `job: 'order'`, is drag and drop: 3 or 4 `events` are cards in a list with a numbered place for each, and the child drags them into story order (write them in the right order; they are shown mixed up; `trap` is an order such as `[1, 0, 2]`); `lines` may be left out so the last page can ask for the whole story from memory. After a miss on a learning page the cards that are in the right place so far turn green; the last page stays neutral. The question sits right under the picture. The story text is one book page: only on a `find` page do its sentences have a bubble in front, because only there are they the things to tap. Game key `cast: false` is for a classic tale with fixed characters, such as a retold public-domain fable: no casting buttons.

**`candy`: the candy shop.** A box holds 10 candies and a case holds 10 boxes, and the hand does the trading. With `add:
[27, 15]` (two to four numbers) the orders roll in one after another, each in its own color, and the child sweeps the
loose candies into the open box: the tenth one makes it snap shut and it hops onto the pile. With `take: [52, 37]` a
customer holds a bag open and the child carries boxes over and sweeps candies in; when the loose ones run out, a box
carried over the tray turns upside down and ten candies tumble out. Over 100 there is a third pile, and a case tips out
ten boxes the same way. Then the child writes the label: boxes are tens, candies are ones. A raccoon takes every candy
that is not on the label, so with 32 written for 42 it walks off with a whole box, and every order leaves in a wagon of
the candy train. Numbers go up to 999 and a pile holds up to 29. Other keys: `trap` (default: the sum with a new ten
left out, or the smaller digit taken from the larger in each place), `teach`, `ask`. To re-theme: `flavors: [['berry',
'#e8508b', '#ffc4dc'], ...]` (an optional fourth item is an emoji to use as the loose piece, such as `'🍪'`), `picks`
(six emoji for the first tap), `maker`, `customers`, `rides` (what pulls the wagons).

**`bank`: the toy shop.** An old cash register eats money, and it wants the exact price only. The child's money stands
on the table in stacks of dollars, dimes and pennies, and every coin says what it is worth. Grab a stack low and more
coins come along; carry them to the register's mouth. When the small coins run out, drag the hammer onto a bigger one:
one dime is ten pennies, one dollar is ten dimes. A kind of coin that a round does not need stays away. Round keys:
`have` and `price` in cents (up to 999; some coin must need breaking), `wallet` to start with odd coins (`[dimes,
pennies]` or `[dollars, dimes, pennies]`), `left: true` to ask, once the price is paid, what is left on the table (the
child rolls the number; default false), `teach`, `ask`. `money: 'dollars'` writes amounts as $2.37; a round with a
dollar or more always does. Every toy that is paid for joins the party. To re-theme: `toys: [['🪀', 'yo-yo'], ...]`,
`banks: ['🐷', ...]` (six, the animal of the piggy bank).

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

**`movers`: moving day.** Toys travel to a giant tree house in boxes of ten and as loose toys. `count: [3, 14]` is a
truck with boxes and ten or more loose toys: the child sweeps ten toys into the open box, pulls the tape across it, and
then lays the number for the truck: a big card (40) hangs on the sign and the little card (4) goes on its zero. Both
known slips can be made by hand, a 14 on the zero reads 314 and a 3 next to 10 reads 103, and then it rains one pancake
for every toy on the sign. `match: 52`: the friend's truck broke down and the child carries everything over to one that
fits one box fewer (or two, with `cap`). A box dropped on the bench bursts open and its ten toys ride along loose;
forget one and ten toys run after the truck. Every truck fills one more cabin of the tree. Round keys: `count` (`[boxes,
loose]`, 0 to 8 boxes and 10 to 19 loose) with `trap` (default: 3 and 14 make 314), or `match` (20 to 99) with `cap`;
`teach`, `ask`. Game key `friend` (the name on the other truck). To re-theme: `toys: [['ball', 'balls', '#e2543f'],
...]` (an optional fourth item is an emoji to draw the toy with), `homes` (instead of the cabins).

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

**`picnic`: a bug picnic.** Counting and comparing for kindergarten, with very little to read. `count: 7` puts 7 bugs on
a blanket (up to ten are scattered, more stand in rows of five; `as: 'ring'` puts 5 to 14 of them around a cake). First
every bug gets one treat: drag the basket over them or tap them. A bug that had one is full, so no bug is counted twice
or skipped. Then a caterpillar crawls in and the child pulls it long, one seat for each bug. `match: [6, 3]` is the bug
dance: 6 bugs wait spread out wide on the top blanket, 3 stand close together on the lower one, and the child leads each
one to a partner, sends the extra ones home or fetches more. A miss plays out: too few seats and a bug stands there with
a suitcase, too many and an elephant sits down, and a bug with no partner dances with a broom. Round 1 opens with one
choice, which bug (`play: false` skips it). Round keys: `count` (1 to 20) or `match` (`[bugs, your bugs]`, 1 to 10 each,
not equal), `as`, `trap`, `teach`, `ask`. Game keys to re-theme: `bugs` (six), `treats`.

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

**`eggs`: an egg farm, for division.** The child does not type a quotient. `share: [12, 4]` is 12 eggs for 4 nests:
Granny Hen is full of eggs, the child drags her along the fence and she lays one egg in every nest she passes, one sweep
after another until she is empty (division as sharing). `pack: [12, 3]` is 12 eggs, 3 in a box: the child drags a box
under the big basket, it fills up and hops onto the truck (division as "how many groups"). When the eggs do not come out
even, `spare: 'nest'` (the default) asks for full boxes only and the rest stays with Granny, and `spare: 'box'` says
every egg wants a ride, so one more box is needed. A raccoon takes the last egg or box back. A miss plays out: a bird
with fewer eggs stamps its feet, eggs without a box get legs and run after the truck, and a frog jumps out of an empty
box. Round 1 opens with one choice, which bird (`play: false` skips it), and after every round chicks hatch and sit on
the wire at the top. Round 1 has numbers on every nest, an arrow along the fence and a ring around the next boxful,
round 2 the numbers, then only the eggs. Round keys: `share` or `pack` (at most 24 eggs, 2 to 6 birds or in a box, an
answer from 1 to 6), `spare`, `trap`, `teach`, `ask`. Game key to re-theme: `birds` (six).

**`garden`: a garden bed, for multiplication.** Every bunny has lunch in its own row, so a product can be seen, built
and cut in two. `grow: [3, 4]` is "3 rows of 4": the child pulls the corner of the bed, it gets wider and longer and
plants pop up in it. The bed is the answer and no number is typed. `seeds: [6, 7]` is a bed of 6 rows of 7 holes. In
round 1 the child leads a bunny along its row with a finger and it sows the row; after that the child gets the seeds
ready first, on a tray with ten in a row, then lets go and the bunnies run and sow. `fence: 5` cuts the bed after row 5,
so 6 x 7 becomes 5 x 7 and 1 x 7; in a bed of 6 rows the child can pull the fence down. A miss plays out: too few seeds
and somebody has an empty row, too many and a jungle grows in front of everything; in a grow round bunnies have no row
or are so full they fall over. Every right bed opens one more door on the hill. Round keys: `grow` or `seeds` (1 to 6
rows, 1 to 9 in a row), `fence` (seeds only), `trap` (grow: `[rows, in a row]` of the bed in the slip; seeds: a number
from 1 to 99), `teach`, `ask`. Game key to re-theme: `plants` (six).

**`choco`: a chocolate workshop, for fractions of a bar.** The game opens with pouring the chocolate, before any math
(`play: false` skips this). `of: [[3, 4]]` is "Give 3/4 of the bar". The child slides a cutter wheel along the bar:
where it stops is where the first piece ends, and when the finger lets go the wheel cuts pieces of that same size all
the way along, so one fourth is the piece that fits 4 times. If they do not come out even, a mouse gets the bit that is
left. Then the child drags pieces onto the tray. `of: [[2, 3], [3, 4]]` is "3/4 is yours. Give 2/3 of it": the bar has 4
rows, 3 are the child's and one is in foil, and the cutter cuts across all rows, so 2/3 x 3/4 shows up as an area. No
number is typed, and any cut that shows the same share is right (4 of 6 pieces for 2/3). The guest's box is made for
just the share that was asked for: too little rattles, too much pops the lid. Round 1 says how many pieces there are and
points the way, round 2 says how many, then nothing until a miss. Round keys: `of` (fractions less than 1 with bottom
numbers from 2 to 6), `trap` (`[pieces cut, pieces given]` in the slip), `teach`, `ask`.

**`golf`: mini golf, for angles.** Give every round a `hole` and it is a real course: the child drags the arrow, the club
turns open from 0° on a protractor on the lawn, and the ball rolls and bounces. `hole: 'hills'` hides a gopher in one of five
molehills, `'bank'` is one bounce into a frog's mouth, `'mill'` goes through a windmill's door, `'zigzag'` is two bounces to a
cannon, and in the last round a volcano full of donuts wakes up. Only the right angle gets there; the angle from the other row
of numbers lands next door, in somebody's bath. Round keys: `hole`, `aim`, `trap` (the head of `golf.js` lists the angles that
fit each hole). Without `hole` it is the plain green: the hole is hidden. `aim: 60` is "Putt at 60°": the putter starts flat at 0° and the child
turns it open with three buttons (10° more, 5° more, 5° back) along a half-circle of marks around the tee, then putts. A
yellow wedge opens as the putter turns, so the angle is a turn the child makes. `turn: [30, 45]` is "Start at 30°. Turn 45°
more": a blue line stays at 30° and the child turns on from there, so the two wedges are parts of one angle. After the putt a
flag pops up where the hole is, and the ball drops in or rolls past it; a miss of 30° or more ends in the pond. From round 3
the half-circle has a second row of numbers running the other way, like a real protractor. Round 1 opens with one choice, the
ball color (`play: false` skips it). Numbers are on every ten in rounds 1 and 2 and on every thirty after that. Round keys:
`aim` or `turn` (multiples of 5), `trap` (the angle putted in the slip).

**`smoothie`: a smoothie bar, for adding fractions.** The game opens with the blender, before any math (`play: false`
skips this). `add: [[1, 2], [1, 3]]` is 1/2 cup and 1/3 cup in one glass. Two glasses hold a pour each, the third is
empty, and the same marks run across all three. The child pulls a cord: more marks come down and the pieces get smaller,
and a glass smiles when a mark lands right on the top of its pour. Marks that make both smile are a common bottom
number. Then the child hangs a swimmer in a rubber ring on the mark where the top will be and pours both glasses into
the third. Nothing is typed, and any marks that land on the top are right (3/6 for 1/2). A miss plays out: the swimmer
goes under, or it is a long way down. Round 1 numbers the pieces and writes 1/2 = 3/6, round 2 keeps the tags, and in
both a pale picture shows where the pours will be (`see` on a round overrides this); from round 3 the child has to
count. Round keys: `add` (two fractions with bottom numbers from 2 to 12, sum of 1 or less, common bottom number of 12
or less), `trap` (`[marks, mark of the swimmer]` in the slip), `see`, `teach`, `ask`. Game key `bar` (`'sunny'` or
`'evening'`).

**`shapes`: a pegboard and a stretchy band.** The child makes shape pets: tap pegs and the band stretches round them in the
order tapped; tap a peg again to take it out. A robot asks for a pet by its properties and the child builds one. `want: {
sides: 4, right: 4, equal: true, tilt: true }` is four same sides, four square corners, standing on a corner. Any shape with
those properties is right, wherever it sits and whatever its size. Each round also needs a `sample` (one right answer, as
`[col, row]` pegs on the 6 by 5 board) and a `trap` (the shape in the slip); the shell checks both when the game loads. A
miss plays out: the robot says what it counted ("0 square corners! I want 4.") and its count stays on screen. A finished pet
fills in, gets eyes and a smile. Round 1 opens with free play: pick a band color and stretch it round three pegs (`play:
false` skips it). Round 1 counts sides and square corners as the child builds and marks the square corners; round 2 counts
sides only.

**`vote`: a pet election, for graphs.** Three kinds of pet come to vote, and the child builds the bar graph: take hold
of the roof of a tower of seats and pull it up, one square is one seat, so the tower is the bar. Then everybody runs to
the seats. `votes: [5, 3, 7]` is how many of each voted (1 to 10). `scale: 2` makes every square a bench for two voters,
with the side of the graph counting by twos. Round 1 opens with ringing a bell (`play: false` skips it). A tap on a pet
makes it hop and say its number, so a mixed crowd can be counted. A miss plays out: too few squares and somebody is left
wobbling on the roof, too many and there are empty seats with a cobweb. The kind with the most votes wears the prize.
Round 1 has the crowd lined up by kind, rounds 1 and 2 write the votes on the roof, then nothing until a miss. Round
keys: `votes`, `scale`, `trap` (three bar heights, in squares), `teach`, `ask`. Game keys to re-theme: `pets` (sets of
three), `prizes` (six emoji).

**`fence`: a farm pen, for perimeter and area.** The same pen is measured two ways, so the hand does two different
things. `around: [4, 3]` is a picket fence, one piece for each step round the outside. `inside: [4, 3]` is grass, one
square for each square inside. In round 1 the child works on the pen itself: pull the fence off its roll all the way
round, or paint the grass on with a finger. After that the pen is over there and the child gets ready first, pulls a
straight fence off the roll or loads squares of grass on the truck (ten in a row), then lets go: the fence wraps itself
round the pen, the truck throws the grass in. A miss plays out: too short leaves a hole and the animals walk out, too
long fences the farmer in, too little grass leaves bare ground, too much makes grass hats. Round 1 opens with a warm-up
(`play: false` skips it). Round keys: `around` or `inside` (`[wide, tall]`, up to 8 by 5), `trap` (1 to 99), `teach`,
`ask`. Game key to re-theme: `animals` (six).

**`hills`: a mountain road, for rounding.** The road is a number line with a valley at every ten (or hundred) and a
hilltop halfway between, and a car that is let go rolls down to the closest valley. `roll: 47` is the number to stop at;
`to: 100` puts the valleys at the hundreds. First the child drives the car over the hills with a finger and stops at the
number (let go too early and it rolls away). Then a goat puts a stone under the wheel, the child drags the hay to the
valley the car will roll to, and "Let go!" shows it: a soft landing, or a splash of mud. A number exactly on a hilltop
rolls forward. Round 1 has a warm-up (`play: false` skips it) and numbers every hilltop, round 2 shows the hills and the
car's number, and after that the hills are in the clouds and the car does not tell its number until it is parked. Round
keys: `roll`, `to` (10 or 100), `trap` (one of the 4 to 6 valleys shown; the shell lists them if the trap is not among
them), `teach`, `ask`.

**`tank`: an aquarium, for volume.** A tank is made of cubes, and every sea friend wants a cube of water of its own.
`room: 24` asks the child to take hold of the glass and pull it wide, deep and tall until it holds 24 cubes; any tank of
24 is right, and `tall: 2` fixes the height (up to 5 wide, 4 deep, 5 tall). `count: [4, 2, 3]` shows the tank and the
child pulls a net over as many friends as can move in; the layers can be pulled apart like an accordion, so no cube can
hide. Then everybody swims in: with too few cubes some are left outside with a suitcase, with too many there are empty
cubes. Round 1 opens with feeding (`play: false` skips it). Round 1 writes the three numbers and their product, round 2
the three numbers, then nothing until a miss. Round keys: `room` (2 to 60, and `tall`) or `count`, `trap` (`[wide, deep,
tall]` for `room`, a number for `count`), `sample` (the tank the hand builds in an example), `teach`, `ask`. Game key to
re-theme: `fish` (six).

**`snail`: a garden path from 0 to 1, for decimals.** The snail's neck is chewing gum: the child pulls its nose along
the path and when the finger lets go the shell rolls after it. `go: 0.35` asks for the nose at 0.35. The path is ten
stones, one tenth each, and a magnifying glass shows the stone the snail is on as ten pebbles, one hundredth each, where
the nose can be pulled too; `show: 'fraction'` writes the target as 35/100. `race: [0.5, 0.25, 0.4, 0.09]` gives three
or four racers a number each: the child pulls every nose as far as its number says, and the longest gets the prize
(`ends: true`: and the shortest one gets a bed). Then they race. A game is all path rounds or all race rounds. On a miss
the leaf pops up at its real place, or the necks snap to their real numbers. Round 1 opens with a warm-up (`play: false`
skips it) and the number walks along with the nose, round 2 numbers every tenth, then only 0, 0.5 and 1 are written.
Round keys: `go` (0.01 to 0.99, and `show`) or `race` (different numbers, and `ends`), `trap` (another place for `go`,
which racer for `race`), `teach`, `ask`. Game keys `racers`, `prizes` (six emoji each). Use `ends: true` on a race
game's last round so one lucky pull is not enough.

**`stickers`: a sticker shop, for multiplying by one digit.** The rain washed the spots off the cows, and all of them
want the same number of stickers. `sheets: [4, 23]` is 4 cows that want 23 each: the child takes hold of the end of a
roll and pulls out strips of ten, single stickers and sheets of a hundred. Ten singles snap into a strip and ten strips
into a sheet, so regrouping happens in the picture. With `parts: true` nothing snaps and the rows stay apart (4 lots of
20 and 4 lots of 3), then 80 + 12 becomes 92 on a win. "Stick on!" shows a miss: too few and a cow has a bald patch, too
many and the pig wears the rest. Every round one cow is stuck into the album. Round 1 opens with a warm-up (`play:
false` skips it). Round keys: `sheets` (`[2 to 6, 11 to 399]`, product up to 999), `parts`, `trap` (a number), `teach`,
`ask`. With `parts`, keep cows times tens and cows times ones at 20 or less. Game key `stickers` (six emoji).

**`zap`: a grow and shrink lab, for times and divide by 10, 100, 1000.** A pet wears a size tag, and its digits sit in place
value slots from thousands to thousandths with the point fixed. `start: 3.2, times: 10` (or `divide: 100`) asks the child
to slide every digit left or right, then zap. Every round has a reason: a `times` round puts a cookie on a high shelf the
pet must grow to reach, a `divide` round a tiny house it must shrink to fit. The pet takes the size the child made, so a
slide the wrong way shrinks a pet that should grow and one slide too many makes it bonk. `show: 'power'` writes 100 as 10².
Zeros that hold a place are drawn in the empty slots. Round 1 opens with picking a pet and tapping a lamp three times
(`play: false` skips it). Round 1 names the slots and resizes the pet while the digits slide, round 2 names the slots,
then nothing. Round keys: `start` (up to 3 digits), `times` or `divide`, `show`, `trap` (the start with its digits slid
another way; it has to fit the slots). Use 1000 on the last round.

**`munch`: a picky muncher, for naming shapes.** The muncher's bib shows the one shape it eats (`eat`: `tri`, `sq`,
`rect`, `circ`, `hex`; a solid `cube`, `cone`, `cyl`, `ball`; or a family, `flat` or `solid`) and `menu` lists 6 to 8
plates, each a shape plus any of `small`, `turn`, `thin`, or one of the look-alikes `open` (three sides that do not
close) and `curvy` (curved sides). The child grabs a shape and tosses it into the open mouth, where it lies on the
tongue and can be taken out again, then presses Munch! All of them and no others must be in there, so there is no single
lucky tap. `name: true` puts only the word on the bib (tapping the bib peeks). A miss plays out: a look-alike is spat
back onto its plate with its corners marked, and a shape that was left turns itself upright or grows for a moment,
because it is the same shape. The muncher gets spots of every shape it ate. Round 1 opens with a warm-up (`play: false`
skips it). Round keys: `eat`, `menu` (at least 2 to eat and 2 to leave), `name`, `trap` (the plates tossed in the slip,
counted from 1), `teach`, `ask`. Game key `munchers` (six emoji). Leave squares off a rectangle menu.

**`blanket`: a nap room, for measuring length with units.** A very long, very sleepy pet wants to lie down on a mat with
12 places. `long: 6` makes it 6 pillows long: the child taps or sweeps the floor, or drags pillows out of the basket,
from its nose to its tail. Then the pet flops down: where a pillow is missing it sags to the cold floor, and on an empty
pillow a rooster sits down and crows. `shift: 3` moves the pet 3 places in from the edge, so the pillows have to start
under its nose. `loose: true` has the pillows laid already with space in between; an elephant pushes them together, and
then the child sees that more are needed. Every pet that sleeps well has a dream. Round 1 opens with a warm-up (`play:
false` skips it), numbers the pillows and points at the next place, round 2 numbers them, then they are plain until a
miss. Round keys: `long` (2 to 11), `shift` (0 to 6; `long` and `shift` together up to 12), `loose` (not with `shift`),
`trap` (how many pillows the slip lays, starting at the edge; with `loose`, how many loose pillows lie there, 2 or more
and fewer than `long`), `teach`, `ask`. Game key `pets` (six emoji).

**No robot voice.** `S.shell.kit.speak(text)` is silent and speaker buttons are hidden unless `Sidekick.shell.voice = true`. Games talk with words, pictures, music and
short signals, so never write a line that must be heard. With the voice on, `speak` reads a line with the device's own voice.
`S.shell.kit.ear(stage, say)` puts a speaker button on the ask card that reads the current line again
(`ear: true` in a shell built on `build` does the same). Keep kid-facing text free of the word the
language check bans for learning ("gap"): say "space" or "spot".

All four of these shells cheer a run of first-try rounds ("3 in a row!") with `S.shell.kit.streak` and `cheer`, and read their
theme lists with `S.shell.kit.themed`, which falls back to the shell's own list when a game's list is not usable.

**The December batch: 36 shells on one frame.** Every shell below is a few lines of drawing and rules on top of
`S.shell.kit.build(name, spec, cfg)` in `shells/core.js`. The frame does the parts that were copied from shell to shell
before: 3 to 6 rounds with the last one solo (`{ alt: [...] }`, see "Fresh puzzles"), teaching that fades (`teach` 2, 1, 0),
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

**Fresh puzzles.** The opening example must never give away a round, and a second play must not be the same puzzles. `shells/core.js` deals every
play from the puzzles a game brings (`deal`), and `sister` picks the example. First play: the rounds as written, one of the `alt` puzzles at the end, and a
spare one for the example. A spare is a puzzle of the same kind as a round: the other `alt` puzzles, and for a shipped game that had none, the entry
for its slug in `shells/spares.json` (`{ "game-slug": [round, ...] }`, tied to the exact `game.js`, so a changed or a model-written game never gets
somebody else's puzzle). An example that would end on the very sentence of a round still to come is passed over, and when nothing safe is left there is no
example. Second play and later (`play` in the frame's start values): the next `alt` puzzle at the end and the left-over spares in earlier rounds of the same
kind. A shell with its own frame calls `K.deal(spec, kinds)` and `K.sister(T, i, first, make)`. A game can bring its own example with `example: { a round }`; then its
rounds are always played as written.

**After three misses in the last round** the child can go on trying. Check stays, a smaller **Finish** shows up next to it, and in a shell game so does
**Show me**, which plays a twin of the round. A right answer on try four or later counts as solved, not as first try, so it never counts as a game done well
without hints. The last card says what happened: "You did it! You kept trying, and you got it." or "Good trying!" with the game's `outro` as the thing to remember.

**True lines.** `why` is said whenever `trap` is true, so it has to fit every wrong answer that `trap` lets through. When one line cannot, give the shell a
`tell(G, d)`: it makes the line from what the child really built, and comes before `why`. A number that can be 1 may be written with the plural ("1 rows"):
the frame turns it into "1 row".

**Lesson shells** (`frosting`, `wheel`, `snip`, `jelly`, `corners`) teach an idea before they ask about it. `frosting`,
`snip` and `jelly` do it with the hands: slice, pull, lay the squares; cut, slide, swing the twin round; fill one layer
and pour it again. `wheel` and `corners` open with a short picture lesson made with `S.shell.kit.watch(X, captions)`:
one caption per picture, a fixed Next button, and the last tap starts the round. Later a 🎬 key on the ask card shows the
lesson again, one picture a tap. In `corners` round 1 then has the child tear the corners and line them up by hand
before filling in a number with `S.shell.kit.dial`. Round 2 keeps a live picture, later rounds show it only after a
miss. Every number pad has one line under it that says what its keys do (`S.shell.kit.padNote`, which `dial` adds by
itself). Circle answers are the number in front of π.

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

**`reader`.** Robot Reader, for capital letters and punctuation. A sentence hangs over a small theater. The child pulls
first letters up until they stand tall, and drags a period, a question mark or a comma to the place after a word. Then
the reader on the stage acts it exactly as it is written: with no stop it runs out of breath, a period on a question and
only a cricket answers. Round keys: want (9 words or fewer), start, marks (`[]` for capitals only), trap, teach, ask,
why, win, say, hint or hints, tag.

**`news`.** Headline Desk, for main idea and the details that back it. The child runs a kid newspaper. A short article
is on the page. The child BUILDS the headline from two rows of chips: who or what the article is about, and what it says
about that. With `facts`, the child also pins the fact cards that back the headline up and leaves the rest. Round keys:
story (2 to 4 sentences), topic (3), about (3), main, facts (4), fits, trap, teach, ask, why, win, say, hint, tag.

**`wordlab`.** Word Lab, for prefixes and suffixes. A word machine holds a root word. The child drags word parts onto
it, orange ones in front, blue ones at the end, to build the word that fits a meaning. Run it! and the new word does
what it says: unlock opens the chest, relock locks it again. Pick roots that need no spelling change. Parts it can play:
un, re, pre, mis, dis, ful, less, er, able, ly, est. Round keys: root, pre (up to 3 parts), suf (up to 3 parts), means,
want, trap, teach, ask, why, win, say, hint, tag.

**`burger`.** Paragraph Burger, for writing that hangs together. The top bun is the main sentence: an opinion, or a
topic. Every piece of food on the board carries a sentence, and the child drags the ones that belong into the burger
(reasons for the opinion, or facts about the topic). Then it is served. What does not belong is alive: "Frogs can jump"
sends a frog out of the bun. Round keys: top, cards (5 or 6), fits (2 to 4), trap, kind ('reasons' or 'facts': the word
used in the lines), teach, ask, why, win, say, hint or hints, tag.

**`comic`.** Comic Cutter, for telling events in order. The pictures of a little comic lie cut up on the desk. The child
lays them on the page (First, Next, Then, Last), and then the comic plays itself in exactly that order: out of order it
acts out nonsense, such as cheese with no bread that lands on the star's head. A panel needs `e` and `t`; `at`, `do`,
`on`, `no`, `as` and `needs` make it act (the file lists them). Round keys: panels (3 or 4), mix, trap, end, teach, ask,
why, win, say, hint or hints, tag.

**`wordtrain`.** Word Train, for sounds and letters. A train has one car for each letter of a short word. The child
hears the word (and sees its picture), then taps letter tiles to load the cars, left to right. Tapping a car unloads it.
Round keys: word (3 or 4 letters), pic, tiles (5 or 6 letters), from, trap (same length), teach, ask, why, win, say,
hint, tag.

**`feelings`.** Feelings HQ, for reading how a character feels. A few lines tell what happened to a character. The child
sets the feelings desk to how the character feels (two arrows flip through feelings) and taps the lines that show it.
Round keys: who, name, parts (3 or 4 lines), feel, clues, feels, trap, teach, ask, why, win, say, hint, tag.

**`casefile`.** Case Board, for answering from what the text says. A small mystery, three photos and four notes. The
child takes hold of a note and pulls a red string from it to the photo it points to. Notes that are true but prove
nothing drop their string. Round keys: q, suspects (3), who, notes (4), clues, trap (`{ who, clues }`), tell (one line
for each clue, then one for the photo), teach, ask, why, win, say, hint or hints, tag.

**`ladybug`.** Ladybug Spots, for the parts of a number. A ladybug wants a number of spots in all, shared over two
wings. Round keys: whole (2 to 10) and part, or split (2 to 10); trap; teach, ask, why, win, say, hint or hints, tag.

**`hotel`.** Hotel Elevator, for tens and ones. A hotel has ten floors with ten doors on each: rooms 0 to 99, a hundred
chart. The child takes hold of the glass elevator and pulls: one floor up is ten rooms more, one door along is one more.
Behind the right door waits somebody hungry. Round keys: to (with an optional from), or from and add (with lobby: true
the elevator starts at room 0); trap (a room that is not the answer); teach, ask, why, win, say, hint, tag.

**`duel`.** Digit Duel, for place value and comparing numbers. A rival sends a number into the ring. The child drags
digit cards onto the mats, one for each place, to make a number that beats it, and the cards bump bellies place by
place, the biggest place first. The rival's number is always the second best that the cards can make, so only the best
order wins. Round keys: cards (2 to 4 digits from 1 to 9, all different), slots, goal ('big' or 'small'), trap, teach,
ask, why, win, say, hint or hints, tag.

**`blockzoo`.** Block Zoo, for putting shapes together. A block animal has an empty tummy made of squares. The child
takes a block, taps it to turn it and drops it into the tummy by hand: a square block fills a square, and two triangle
blocks fill a square. A block that does not fit that way goes bonk, and one in the tummy can be moved or taken out
again. The animal wakes up only when there are no holes left. Round keys: hole (1 to 6 squares), with ('tri', 'sq' or
'mix': both must be used), trap ({ tri: 3 }: the blocks laid in the slip), teach, ask, why, win, say, hint or hints,
tag.

**`frog`.** Frog Hops, for multiples and factors. Lily pads are numbered along a pond. A frog starts at 0 and takes
equal jumps. A fly sits on one pad. Round keys: fly (up to 40) with hops or jump (2 to 10); or meet ([a, b], first
shared pad up to 40); trap; teach, ask, why, win, say, hint or hints, tag.

**`lemonade`.** Lemonade Stand, for word problems told in pictures. Every cup in the row takes the same number of
lemons. The child sweeps lemons out of the crate (rows of ten) for all the cups together, then pours: too few is water,
too many is sour. With `paid`, the crate holds that many lemons and the goat gets what the cups leave. Round keys: order
(1 or 2 lines of [how many 1 to 8, lemons in each 1 to 9]), paid or have, trap, teach, ask, why, win, say, hint or
hints, tag.

**`pizza`.** Pizza Party, for fractions as sharing. Three jobs, each with its own hands: roll the pizza wheel along the
rim to cut and pull the pan past the friends; pull the paddle out of the oven until there are enough pizzas; pull in the
line of friends that can eat. Round keys: share ([1 to 5 pizzas, 2 to 8 friends], trap [cuts, slices each]); or eat
([friends up to 10, a, b] with a whole-number answer up to 10); or feed ([1 to 5 pizzas, 2 to 8 slices], answer up to
16); trap; teach, ask, why, win, say, hint, tag.

**`mirror`.** Mirror Maze, for symmetry, lines and angles. In a hall of light the child sweeps a finger over half a
glass butterfly until both sides match, or turns a beam 15 degrees at a time: parallel to a rail, square across another,
or to a right, acute or obtuse angle. Round keys: wing (2 to 4 rows of 2 or 3 tiles) and trap (rows); or beam
('parallel', 'perp', 'right', 'acute' or 'obtuse'), fixed (a multiple of 15), edge: true (the biggest acute or smallest
obtuse angle; use it on the last round) and trap (angle); teach, ask, why, win, say, hint or hints, tag.

**`machine`.** Mystery Machine, for rules and patterns. A machine follows a hidden rule (times something, then plus
something). The child drags cups of beans into its mouth and watches what jumps out: each cup adds a row to a table.
Then the child pulls out as many lily pads as the next cup will need, or builds a machine that does the same from pipes
that split (times) and a tube of extras (plus). Round keys: rule ([times 1 to 9, plus 0 to 9]), feeds (3 or 4 numbers),
q (with an answer up to 99) or find: 'rule'; trap; teach, ask, why, win, say, hint or hints, tag.

**`junk`.** Space Junk Sort, for sorting and counting groups. A little robot holds one piece of space junk at a time.
Every piece has a shape and a color. The child taps the bin it belongs in, by the rule on the bins. Round keys: items (5
to 9, each 'shape color' with shape star, ring, bolt or cube and color red, blue, green or yellow, plus an optional
'big'), by, most, trap, teach, ask, why, win, say, hint or hints, tag.

**`dragon`.** Dragon Daycare, for measuring with a ruler and showing lengths on a line plot. A baby dragon lies along
the ruler and the child pulls out a bed as long as the dragon; or eggs open one by one and the child carries each
hatchling to its length on the growth chart. Round keys: long (up to 10) with start and step; or plot (5 to 8 lengths
from 1 to 8); trap; teach, ask, why, win, say, hint or hints, tag.

**`wand`.** Wand Shop, for adding and subtracting decimals. It is the first day at magic school and the shop takes three
kinds of coin: a gold 1, a silver 0.1 and a copper 0.01. Each kind has its own lane on the counter. The child pulls
strings of coins out of the bowls, and ten in a lane become one bigger coin in the next. With `paid`, the child counts
up from the price and what was added is the change. Round keys: buy (1 or 2 prices up to 9.99), paid, trap (keep every
digit of it and of the answer at 9 or less), teach, ask, why, win, say, hint or hints, tag.

**`heist`.** Museum Heist, for the order of operations. A goofy crew is sneaking things BACK into the museum. The hall
is an expression with a laser beam at every operation sign. The child pulls the crew member down onto a beam: it goes
out and its two numbers slide together and become one. The vault opens only if the last number left is the true value,
so the beams have to go out in the right order: inside the brackets first, then times and divide, then plus and minus,
left to right. Round keys: expr (2 or 3 operations, whole-number steps), trap (the beams in the slip's order, counted
from 1), teach, ask, why, win, say, hint or hints, tag.

**`tiny`.** Tiny House, for "times as big" and scale. Tiny people live under the floor and have a tiny copy of
everything in the big house, some number of times smaller. The child pulls the tiny thing to its size, or carries copies
of the plan upstairs and lays them end to end as long as the real one. Round keys: real (up to 30) and scale, with an
answer up to 20; or tiny and scale, with an answer up to 99; trap; thing (0 to 4: sofa, tub, bed, piano, tea table);
teach, ask, why, win, say, hint or hints, tag.

**`balloon`.** Hot Air Balloon, for adding and subtracting negative numbers. A delivery balloon floats past a town of
doors: 0 is the street, the tower is above it and the doors in the rock are below. A little balloon tied to the basket
is +1 and a sandbag is −1. The child ties them on or heaves them over the side by hand, and the town slides by one door
for every one. Round keys: heat and bags (0 to 9 each: where the balloon starts), op ('+' or '−') and n (−9 to 9, not
0), or zero: true, or gust (one or two pushes from −9 to 9); trap; teach, ask, why, win, say, hint or hints, tag. Keep
every height from −10 to 10.

**`lunchbox`.** Mystery Lunchbox, for expressions with a letter. Every lunchbox hides the same number of treats, and
that number is called x. Loose treats lie next to the boxes, so "3 boxes and 2 loose ones" is 3x + 2. The child pulls in
one gull for every treat, ten on a rope, or carries the boxes and loose ones of all the orders onto one tray. Round
keys: boxes (1 to 6), loose (0 to 9) and x (2 to 9); or trays (1 to 3 pairs) with an optional times (2 to 4); trap; by
('plate' or 'stock'); teach, ask, why, win, say, hint or hints, tag.

**`ramp`.** Skate Ramp, for slope as "up for every 1 over". A skater wants to roll up to a platform. The child builds
one ramp piece: for every 1 step over, how far up? The ramp is that piece again and again. Round keys: to [over, up]
(over 1 to 9, up 1 to 8), from [over, up] (optional), trap; the steepness and the trap must be a multiple of 0.5 up to
8; teach, ask, why, win, say, hint or hints, tag.

**`towers`.** Level the Towers, for the mean as a fair share and the median as the middle one. The child takes blocks
off the tall towers and puts them on the short ones until every beaver carries the same; or carries the beavers into a
line, shortest to tallest, and crowns the middle one. Round keys: towers (3 to 6 heights from 0 to 9 with a whole-number
mean) and trap, with an optional call: true (pull a laser line to the level first, then watch); or line (3, 5 or 7
different heights from 1 to 9, not already in order); teach, ask, why, win, say, hint or hints, tag.

**`giftwrap`.** Gift Wrap, for surface area. The gifts want to stay a surprise, so every side of the box has to be
covered. The child pulls scissors over squared paper, so many across and so many down, and the sheet folds itself onto a
side that it fits; turning the box with a finger shows what is still bare. Six sheets hide it. Round keys: box [long,
wide, tall] (1 to 6 each, needing up to 99 squares), trap (the squares the slip uses); teach, ask, why, win, say, hint
or hints, tag.

**`toys`.** Back in Place, for slides, turns and flips. The toys came alive and have to be back on their outlines before
the door opens. The child moves one toy with six keys: left, right, up, down, a quarter turn to the right and a flip
(left side to right side). Round keys: shape, at, moves, trap, rule; teach, ask, why, win, say, hint or hints, tag.

**`zip`.** Zip Line Rescue, for the Pythagorean theorem. An animal is stuck on the roof of a tower. A zip line runs from
the roof over the pool to a landing pad, so tower, pool and rope make a right triangle, and every side carries its own
square. Give two of the three and the child makes the third with a finger: pull the rope out, slide the pad, or pull the
roof up. Round keys: two of tower, far, rope (they must make a right triangle with whole sides up to 20), trap; teach,
ask, why, win, say, hint or hints, tag.

**`frosting`.** Frosting Factory, a lesson shell for the area of a circle (and, for mixed games, the way round its
edge). Round keys: r (1 to 9) or d (2 to 18, even), edge, trap; teach, ask, why, win, say, hint or hints, tag.

**`wheel`.** Paint Roller Road, a lesson shell for the way round a circle (circumference). A wheel with wet paint on its
rim rolls along a road marked in steps of π: one full turn paints a stripe exactly as long as the way round the wheel.
The child plants a flag where the wheel will stop, or pulls the wheel bigger or smaller until it would paint the stripe
that is there. Answers are the number in front of π. Round keys: d or r (with turns 1 to 5), or stripe with find ('r' or
'd') and turns; trap; teach, ask, why, win, say, hint or hints, tag. Give round 2 the same keys as round 1.

**`snip`.** Quilt Shop, a lesson shell for the area of a parallelogram and of a triangle. A worn-out patch lies on a
squared mat. The child cuts a slanted patch down its height and slides the corner over, or swings a triangle's twin
round a pin, then pulls the new cloth off the roll, so many wide and so many tall (for one triangle, cut from corner to
corner). Round keys: para [base, height] with lean (1 to 4, not more than the base), or tri [base, height] with peak (0
to base + 3); side (a label for the slanted side); trap; teach, ask, why, win, say, hint or hints, tag.

**`jelly`.** Jelly Tower, a lesson shell for volume as base × height. The child sweeps a finger over the pan to fill it
with cubes for one layer, then taps the mold: every tap pours the whole pan in once. That works for any base: a
rectangle, a triangle, an odd shape, or a circle. The mold is glass in round 1, then tin until the lift. Round keys:
tall (1 to 9) with one of base [long, wide], area, tri [base, height] or cyl (radius); across (true: label the circle by
its way across); trap; teach, ask, why, win, say, hint or hints, tag.

**`corners`.** Corner Tear, a lesson shell for the angles of a triangle. Tear the three corners off any paper triangle,
put them point to point, and they make a straight line: 180 degrees. So when two corners are known, the third is
whatever is left of the straight line. Round keys: two [left, right], right, or iso; big, small; trap (all multiples of
5); teach, ask, why, win, say, hint or hints, tag.

**`socks`.** Laundry Day, for odd and even. The child pulls one sock onto another to make pairs for penguins with cold
feet, then pulls up a flag, EVEN or ODD; or throws the socks up and down to caterpillar twins until both are the same
length. Round keys: socks (3 to 19) or twins (an even number from 4 to 20); trap (twins only: [left, right]); teach,
ask, why, win, say, hint or hints, tag.

**`vending`.** Snack Machine, for what a function is. A machine WORKS when every slot gives exactly one snack. Two slots
may give the same snack. One slot wired to two snacks jams. The child drops coins into the slots, watches what comes out
and pulls out the plug, the table column or the dot that jams it; a machine that already works is left alone and proved
with every slot. Round keys: pairs (3 to 8 pairs [x, y] with x and y from 0 to 4, at most two y for one x, and one y
shared by two x), table or graph (true), teach, ask, why, win, say, hint or hints, tag.

### What each shell can host

A shell is a mechanic, not a topic. Pick the shell by what the child's hands should be doing, then write rounds for the
skill. "Proven" means a reference game in `data/games/shells/` passes the robot on that skill.

| Shell | The mechanic underneath | Math it can host | Proven on |
|---|---|---|---|
| `dispatcher` | number line: start, jump, landing (forward or back) | elapsed time, adding and subtracting on a number line, skip-counting, miles, cents | 3.MD.A.1-3 (time), 2.NBT.A.2-2 (count by tens) |
| `oven` | make the difference between two values, by turning a clock hand or burning wood | elapsed time, subtraction with regrouping, missing addends, temperature, weight | 3.MD.A.1-2 (time), 3.NBT.A.2-2 (3-digit subtraction) |
| `deli` | cut or measure on a ruler where the object need not start at 0 | length in whole, half and quarter units, tenths, centimeters, fractions on a number line | 2.MD.A.1-2 (whole inches), 3.MD.B.4-1 (half inches) |
| `recycle` | sort a batch of labels into 2 or 3 bins | any sorting rule: more or less than half, even or odd, shapes, bigger or smaller, true or false | 4.NF.A.2-2 |
| `pitstop` | pick every number that fits a rule, and fill to one value if you like | multiples, factors, even and odd, primes, rounding, any rule plus a computed number | 4.OA.B.4-2 |
| `drive` | move on a grid to a named point | coordinates, directions, distance on a grid | 5.G.A.2-1 |
| `gallery` | paint a grid, mirror a pattern, or make a total from coins | area, arrays, symmetry, money | 3.MD.C.7-1 |
| `train` | number line jumps, loading to a total, ordering | sums and differences as jumps, totals, ordering numbers | 2.MD.B.6-2 |
| `clinic` | fill, share out on trays, or weigh | equal groups, multiplication and division, fractions of an amount | 3.OA.A.3-1 |
| `rescue` | pull a ladder, a water level or a hose to an amount | comparing and measuring lengths, capacity | 2.MD.B.5-1 |
| `kitchen` | cover some of the equal parts of a dish to match an amount | equivalent fractions, comparing fractions | 3.NF.A.3-2 |
| `shootout` | walk the distance between two points on a grid line, or pull the ball to one of 4 to 6 answers | distance across an axis, points in four quadrants, any short question with one answer | 6.NS.C.8-2 |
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
| `eggs` | deal a pile into equal groups, one each round and round or one full box at a time | division as sharing, division as how many groups, remainders and what a story needs from them, unknown factors, equal groups | 3.OA.A.2-1, 3.OA.A.2-2, 4.OA.A.3-2 |
| `garden` | pull an array to size, or get one seed ready for every hole, with a fence to split it | products as equal groups and arrays, multiplication facts, the distributive property, the commutative property, arrays in grade 2 | 3.OA.A.1-1, 3.OA.C.7-2, 3.OA.B.5-3 |
| `choco` | cut a whole into equal pieces by the size of the first and hand some over, with part of it marked off | unit fractions, a/b as a copies of 1/b, equivalent fractions, a fraction of a fraction, area with fraction sides | 3.NF.A.1-2, 5.NF.B.4-1 |
| `golf` | turn to an angle on a protractor and see where it sends you | making and measuring angles, reading the right protractor scale, angles that add, acute, right and obtuse | 4.MD.C.6-1, 4.MD.C.7-1 |
| `smoothie` | find marks that land on the top of two amounts, then mark where both together will reach | adding fractions with like and unlike bottom numbers, common denominators, equivalent fractions, estimating a sum | 4.NF.B.3-1, 5.NF.A.1-2 |
| `shapes` | build a shape on pegs to match a list of properties | sides and corners, triangles to hexagons, rectangles, squares and rhombuses, right angles, shapes in any position | 2.G.A.1-2, 3.G.A.1-1 |
| `vote` | pull up a bar for each kind in a crowd | picture and bar graphs, scaled graphs, sorting data into categories, how many more from a graph | 2.MD.D.10-1, 3.MD.B.3-1 |
| `fence` | pull or load exactly enough to go round a rectangle, or to cover it | perimeter, area by counting squares, area as rows times columns, telling perimeter from area | 3.MD.D.8-1, 3.MD.C.7-2 |
| `hills` | stop at a number on a line, say which mark is nearest, then watch | rounding to the nearest ten or hundred, the halfway point, benchmarks on a number line, estimating | 3.NBT.A.1-2, 3.NBT.A.1-1 |
| `tank` | pull a box of unit cubes to a given volume, or count the cubes in one | volume as unit cubes, V = l x w x h, layers, cubes hidden inside a solid | 5.MD.C.5-1, 5.MD.C.3-2 |
| `snail` | pull to a decimal on a 0 to 1 line, or pull three or four racers to theirs and compare | tenths and hundredths, decimals on a number line, fractions with 10 or 100 as decimals, comparing and ordering decimals | 4.NF.C.6-2, 4.NF.C.6-1, 4.NF.C.7-1 |
| `stickers` | pull out n lots of a 2 or 3 digit number in hundreds, tens and ones | multiplying by one digit with place value, regrouping, partial products | 4.NBT.B.5-1, 4.NBT.B.5-3 |
| `zap` | shift a number's digits left or right across a fixed decimal point | multiplying and dividing by 10, 100, 1000, powers of ten, a digit is worth 10 times the place to its right | 5.NBT.A.2-2, 5.NBT.A.2-3 |
| `munch` | pick every item of a kind from a mixed set of drawn shapes | naming shapes at any size or turn, flat and solid shapes, naming solids, defining attributes, closed and open figures | K.G.A.2-1, K.G.A.2-2, 1.G.A.1-1, K.G.A.3-1 |
| `blanket` | lay unit blocks along an object, with or without lining up the start | measuring with non-standard units, lining up ends, comparing lengths | 1.MD.A.2-2, K.MD.A.2-1, 1.MD.A.2-1 |
| `reader` | mark up a sentence word by word and watch it acted out | capital letters, end marks, commas in a list, telling a statement from a question | L.K.2-1, L.1.2-3, L.1.2-2 |
| `news` | build a headline from a topic chip and an about chip, then pin the facts that back it | main topic, main idea and key details, summarizing an information text | RI.3.2-2, RI.1.2-1 |
| `wordlab` | build a word from parts to match a meaning | prefixes, suffixes, base words, word meaning from word parts | L.3.4-2, L.2.4-2 |
| `burger` | pick every card that supports a statement and leave the rest | reasons for an opinion, staying on topic, topic sentence and details | W.3.1-2, W.2.2-1 |
| `comic` | put pictures in order and watch the story play as laid | sequencing a narrative, beginning, middle and end, cause and effect | W.1.3-1, W.K.3-1 |
| `wordtrain` | build or change a word one sound at a time | swapping a sound, blending sounds, spelling short words | RF.K.2-5, RF.1.3-2 |
| `feelings` | set a label and mark the lines that prove it | character feelings, how characters respond to events, evidence in a story | RL.1.4-1, RL.2.3-1 |
| `casefile` | tie only the evidence to the answer it proves | key details, who, what, where and why questions, citing evidence | RL.3.1-1, RL.1.1-1 |
| `ladybug` | split or complete a total across two parts | making ten, number pairs, decomposing a number in more than one way, missing addends | K.OA.A.3-2, 1.OA.D.8-1, K.OA.A.4-2 |
| `hotel` | move on a hundred chart by tens and ones | ten more and ten less, adding tens, adding two-digit numbers, finding a number on a hundred chart | 1.NBT.C.4-2, 1.NBT.B.2-4, 1.NBT.C.5-1 |
| `duel` | arrange digit cards into a number that beats another | comparing two- and three-digit numbers, the value of a digit by its place | 2.NBT.A.4-1, 1.NBT.B.3-1 |
| `blockzoo` | turn smaller shapes and drop them into an outline until it is full | composing shapes, two triangles make a square, filling an outline with no holes | K.G.B.6-2, K.G.B.6-1 |
| `frog` | set a jump size or a number of equal jumps on a number line | unknown factors, division as repeated jumps, multiples, least common multiple | 3.OA.A.4-2, 3.OA.A.4-1, 3.OA.B.6-1, 6.NS.B.4-2 |
| `lemonade` | work out a total from equal groups and sweep it out of rows of ten | equal-groups word problems, two-step word problems, what is left over | 3.OA.A.3-1, 3.OA.D.8-1 |
| `pizza` | cut wholes into equal parts and deal the parts out | fractions as division, a whole number times a unit fraction, dividing a whole number by a unit fraction | 5.NF.B.3-1, 4.NF.B.4-3, 5.NF.B.7-2, 5.NF.B.3-2 |
| `mirror` | finish a mirror picture, or turn a line to an angle | lines of symmetry, right, acute and obtuse angles, parallel and perpendicular lines | 4.G.A.1-2, 4.G.A.3-1, 4.G.A.1-3 |
| `machine` | feed a machine numbers, watch what comes out, then state or build its rule | number patterns and rules, input and output tables, y = mx + b from a table | 6.EE.C.9-2, 4.OA.C.5-3 |
| `junk` | sort things one at a time into bins by one attribute, then compare the bins | sorting and classifying, keeping to one rule, counting categories, which has most | K.MD.B.3-1, K.MD.B.3-3 |
| `dragon` | pull out a length to match one on a ruler that need not start at 0, or plot lengths | measuring in inches and half inches, line plots | 2.MD.D.9-2, 3.MD.B.4-1, 2.MD.A.1-2 |
| `wand` | pay an exact decimal amount with coins worth 1, 0.1 and 0.01 | adding and subtracting decimals, lining up the decimal point, change from a whole number | 6.NS.B.3-1, 5.NBT.B.7-1 |
| `heist` | do the operations of an expression in an order of your choosing and see what it makes | order of operations, brackets, evaluating expressions | 5.OA.A.1-2, 6.EE.A.2-4 |
| `tiny` | make something a number of times as long, or as short | "times as many" comparisons, scale drawings, scale factor | 7.G.A.1-1, 4.OA.A.1-1 |
| `balloon` | put in or take out +1s and -1s and watch a vertical number line | adding and subtracting integers, subtracting a negative, opposites make zero | 7.NS.A.1-1, 7.NS.A.1-2, 7.NS.A.1-5, 7.NS.A.1-3 |
| `lunchbox` | count boxes (x) and loose ones apart, or open the boxes | evaluating expressions, combining like terms, the distributive property | 6.EE.A.3-2, 6.EE.A.2-3, 6.EE.A.3-1 |
| `ramp` | set "up for every 1 over" and watch the line it makes | constant of proportionality, unit rate, slope from two points | 7.RP.A.2-2, 8.F.B.4-1 |
| `towers` | move blocks from tall to short until all are level, or call the level first; or order then take the middle | mean as a fair share, median | 5.MD.B.2-2, 6.SP.A.3-3, 6.SP.B.5-3 |
| `giftwrap` | cut a sheet of squares for every face of a box | surface area, nets of prisms, faces that cannot be seen | 6.G.A.4-2, 7.G.B.6-3 |
| `toys` | slide, turn and flip a shape on a grid onto an outline | translations by a rule, rotations, reflections, congruence by rigid motions | 8.G.A.3-1, 8.G.A.2-1 |
| `zip` | pull the third side of a right triangle to length, with a square on every side | the Pythagorean theorem: hypotenuse or a leg | 8.G.B.7-1 |
| `frosting` | slice a cookie and lay radius squares on it, then stretch one square of frosting (or a candy rope) to the right size and pour | area of a circle, circumference, telling the two formulas apart | 7.G.B.4-2, 7.G.B.4-3 |
| `wheel` | say where the stripe of a rolling wheel ends, or size the wheel to its stripe | circumference from diameter or radius, several turns, working back to the radius | 7.G.B.4-1 |
| `snip` | cut and move a shape into one whose area you know | area of parallelograms, triangles and right triangles | 6.G.A.1-1, 6.G.A.1-3, 6.G.A.1-2 |
| `jelly` | fill one layer of a base of any shape and pour it as often as it takes | V = l x w x h, V = B x h, triangular prisms, cylinders | 5.MD.C.5-2, 5.MD.C.5-1, 8.G.C.9-1 |
| `corners` | put the known angles on a straight line and find the opening that is left | triangle angle sum, right and isosceles triangles, unknown angles | 7.G.B.5-2, 8.G.A.5-1 |
| `socks` | match things in pairs and say if one is left over, or deal them out to two twins | odd and even by pairing, an even number as two equal addends, doubles | 2.OA.C.3-1, 2.OA.C.3-2 |
| `vending` | try the inputs of a mapping and remove pairs until every input has exactly one output | what a function is, functions and non-functions as mappings, tables and graphs, the vertical line test | 8.F.A.1-1, 8.F.A.1-2 |
| `clocktower` | read or set an analog clock | hour, half hour, five minutes, to the minute. Clocks only. | 2.MD.C.7-1 |
| `dayline` | carry a thing to its hour in the AM or PM half of a day | AM and PM only | 2.MD.C.7-2 |

**Teaching in round 1.** Nearly every shell draws its own teaching and takes `teach: 2 | 1 | 0` on a round (default 2,
1, 0, 0...). `recycle` also has a plate that shows a fraction piece on a circle (`peek: 'pie'`). `clinic`, `train` and
`gallery` are driven by their text, so teach there by giving round 1 and 2 a `say` that works one example ("Half of 8 is
4, so 3 out of 8 is less than half"). Help should fade: full in round 1, lighter in round 2, gone after that, back only
after a miss.

**`clocktower`: set the town clock.** The great clock has stopped, and whatever it says, the town does. The child takes
hold of the big iron hands and turns them, and the sun and the town run along. Sixty little lamps sit around the face
and light up behind the long hand, five from one number to the next. A pigeon sits on the 12, so the long hand always
goes round from the top. With `start: '3:00'` and `time: '3:10'` only the long hand turns; otherwise first the short
hand, then the long one. `read: true` turns it around: the clock is right and the child rolls the numbers of a shop sign
until it says the same. Only that sign ever writes the time in digits. A right time rings the bells and a shop wakes up;
too late and the bread is burnt. Round 1 has a tag with 5, 10, 15 ... at every number, round 2 shows each tag as the
hand gets there, then none until a miss. Round keys: `time`, `trap`, `start` (default `'12:00'`), `fine: true` for times
that are not on a five, `read`, `teach`, `ask` (`options` is not needed any more). Game key `hats` (six emoji).

**`dispatcher`: run the station.** A toy train is wound up for exactly the trip, then it stops, wherever it is. The
child takes the little station by the hand and walks it along the line, one rail for every space, then the train really
runs. Two jobs: find where it stops (the default), or pull the train back to where it has to start (`find: 'leaves'` or
`'start'`). `kind: 'time'` (default) uses clock times in 5-minute spaces: keys `leaves` or `arrives`, `trip`. `kind:
'number'` uses plain numbers: keys `start` or `end`, `jump`, with game keys `step` (one space) and `words { unit }`.
Teaching fades: `teach: 2` (round 1) says what every rail is worth, counts them and reads the sign's place, `teach: 1`
(round 2) only the sign, then it says "?" until the train is there. Other keys: `to` (the place), `trap` (the trip that
was laid in the slip, default one space short), `span` (default 12 spaces), `ask`. Game keys `room` (`'day'` or
`'night'`), `riders` (six emoji).

**`deli`: the sub shop.** A long sub lies above a ruler and need not start at 0. A customer in a stretchy sweater orders
a length, the knife follows the child's finger, and chop! The customer eats one bite for every space on the ruler and
gets just as long as the piece, so the length is not the number under the knife. A round with `measure: true` has twins:
one has a piece already on a ruler of its own, and the child cuts one just as long from a new sub that starts at 0 (not
in the last round). Teaching fades: `teach: 2` (round 1) counts the spaces while the knife moves, `teach: 1` (round 2)
shows where the sub starts and the spaces without numbers, then nothing until a miss. `step` can be 1, 0.5, 0.25 or 0.1
(with game key `decimal: true` to write 1.5, not 1½), so the same shell does whole inches, halves and quarters, tenths
and centimeters. Round keys: `length`, `from` (default 0), `measure`, `trap` (the knife position in the slip), `max`
(end of the ruler, default 12), `end`, `step`, `unit`, `teach`, `ask`. Game keys: `max`, `step`, `unit`, `decimal`.

**`dayline`: plan the day.** The day is one long path over a hill: up from midnight to noon (AM) and down again to
midnight (PM), with every clock number on it twice. The child picks a thing up and carries it along the path to its
hour. The sky, the clock on the house and the kid's day follow the finger: asleep, breakfast, school, play, bath. Hang
it on the wrong half and it happens then: pancakes in the bath tub. Only round 1 says AM or PM in the question (`tell`);
after that the child decides. In rounds 1 and 2 the house stands open while the thing is carried, later it is closed
until the child has decided. Noon (`'12:00 PM'`) and midnight (`'12:00 AM'`) can be asked. Round keys: `what`, `icon`,
`at` (`'7:00 AM'`, on the hour), `tell`, `trap` (default the same clock time in the other half), `teach`, `ask`. Game
key `kids` (six emoji). Example: `{ what: 'Lunch', icon: '🥪', at: '12:00 PM' }`.

**`oven`: bake it just right.** "How far from this to that", made with the hands. `kind: 'time'` (default): dough goes
in at one time and a customer comes at another. The child turns the long hand of the bakery clock, and every 5 minutes
lays one more piece of ribbon round it. With help the egg timer counts along; later the child counts and winds the egg.
Keys `in`, `out` (on a five, up to 115 minutes apart). `kind: 'number'`: the oven is hot and the recipe wants it hotter.
A log is 100, a stick is 10, a twig is 1: the child feeds what the oven has already to a beaver, sawing a stick into ten
twigs when needed, and what is left goes in the fire. Keys `from`, `to` (whole numbers under 1000), with game key `words
{ a, b, unit, low, high }`. Default `trap`: for time, the times subtracted like plain numbers; for number, the smaller
digit taken from the larger in each place. Also `teach`, `ask`. Too little and raw dough crawls out, too much and a
brick lands on the floor. Game key `friends` (six emoji: who comes for bread).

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
