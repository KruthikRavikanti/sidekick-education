# Building the math games: the brief for every builder

You are one of a team of Claude sessions. Deesha Panchal (co-founder of Sidekick) asked for a phenomenal, beautiful, hands-on
game for every K to 8 math skill that has none. Each builder owns some WORLDS. A world is one shell file plus one game per skill.
Nobody will check in with you while you work: make good choices, and do not stop until all your worlds are saved.

## 1. Start
1. You are in a clone of KruthikRavikanti/sidekick-education on branch `math-k8-work`. Run `bash tools/m8/setup.sh` once.
2. `python3 tools/m8/skill.py me <YourName>` prints your worlds, every skill, its known slip and sample questions.
3. Read, in this order: this file; `backend/games/kit/shells/firefly.js` and `pricecut.js` with their games in `data/games/shells/`
   (these two set the bar; run `python3 tools/m8/check.py firefly-night-teen-numbers --look` and open the picture); `core.js` from
   "the common frame" down; `pieces.js`; and the comment at the top of "worlds that bring their own look" in `look.js`.
   Open `tools/m8/pieces.png` to see every painted piece. `frosting.js` is a richer lesson example if you want one.
4. For each world: design, build, look, fix, save. Then the next one.

## 2. What makes a game good enough (Deesha's own rules)
- **Not a quiz.** The child MAKES the answer with their hands: drags, slides, cuts, pours, stacks, turns, builds. Never "tap the right
  answer out of four". If your idea is really a question with answer buttons, throw it away and find the doing in it.
- **The picture carries the math.** Someone who cannot read should see what to do and why a try did not work. The idea of the skill must
  be the rule that wins, and the slip must look different in the picture from the right answer.
- **One short line at a time.** Grades K to 5: 14 words at most in a sentence, best under 9, words a 6-year-old knows. Grades 6 to 8: 18.
- **Every touch changes something at once**: something moves, pops, clicks, wobbles, makes a sound (`K.sound`, `K.fx`).
- **A miss is funny and useful.** Play out what the child's own answer does in this world (too short: splash; too many: it tips over),
  then say in one line what to try. Never shame. Banned words anywhere a child reads: gap, behind, grade level, wrong, incorrect, fail,
  failed, failure, stupid, dumb, bad job. No em dashes anywhere, not in text, code comments or meta.
- **It feels like a place.** Its own painted scenery (`art`), its own colors, characters, sounds, jokes. Worlds do NOT have to match each
  other; they all have to look wonderful. Surprise us. Someone seeing a screenshot should want to play it.
- **Something builds up over the rounds** (a parade grows, a tower rises, a crowd gathers) and the last round ends big (`fx.finale`).
- **Help fades**: round 1 guides with the hand and shows the idea (teach 2), round 2 a little (teach 1), then none; after a miss it returns.
- **The whole skill is covered.** The rounds of a game together touch every part of the skill (read the skill text, both sample questions
  and the slip): all cases, not five copies of one. Hard cases (across zero, leading zeros, equal amounts, 0) belong in there.
- **Games in one world must feel different from each other**, not the same game with new numbers: add a round `kind` or mode with its own
  picture, prop or action for each skill, and vary the sky, colors or characters with a game key.
- **The math is right.** Work every number out twice. The `trap` is what a child with the known slip would really make. Models are drawn
  to scale. Fractions of a whole are equal parts. Angles measure what they say.
- Grades 6 to 8 use the sleek look: `sleek: {...}` in `K.look`, grown-up themes, dry humor, no baby talk, no cute animals as hosts, and
  no real brands, logos, songs, shows or known characters. Give every sleek world its own colors, light or dark: not all purple.
- Safe: no betting, weapons, scary or sad things, no real people, nothing about bodies or food being bad.

## 3. The code, in short
One file `backend/games/kit/shells/<shell>.js`, plain old JavaScript like the examples, 80 to 260 lines. Start with a comment that lists every
key with examples. Do not edit `core.js`, `look.js`, `pieces.js`, `art.json`, `KIT.md`, tests, or another builder's files: others are using them now.
If something shared is truly broken, work around it in your file and write it in your log.

    K.look('name', { world: 'sky|none|0||wood|0', host: '🦉', fx: 'splash', art: function (p) { return svg; } });      // K to 5
    K.look('name', { sound: 'pluck|-3', fx: 'zing', sleek: { bg: ['#0d2b2a', '#14514b'], acc: '#ffd166', acc2: '#ff6b6b', light: false, pattern: 'topo', crew: { style: 'locs', gear: 'glasses' } } });   // 6 to 8. Returns the theme T: T.ink, T.soft, T.panel, T.line, T.acc, T.acc2, T.good, T.warn, T.bg1, T.bg2

- `world`: `top|surface|horizon|props|instrument|key`. Tops: sky dusk night sea space stage wall:#hex:pattern. Surfaces: none grass wood
  table sand water road snow stone tile ... Instruments: bell wood pluck chip bubble. `fx`: splash vroom coin chomp whoosh zing bell snip thud.
- `art(p)`: svg painted over that, 100 wide and `p.T` tall. The stage begins at `p.top` (27), so stage y = art y − 27. Use `K.P` pieces,
  gradients (`P.grad`), `p.pic(emoji, x, y, size)`. Keep the middle calm so the puzzle can be read. This is where a world becomes a place.
- `K.build(name, spec, cfg)` is the frame. cfg: picks (6 emoji), pickKey, pickLabel, lines [pick line, warm-up line], intro, host (emoji;
  a drawn person in sleek), emoji, done, last, bg?, askSize, cheerAt, height (number or fn), `read(o, name, spec)` checks one round's keys and
  returns r (call `K.fail(shell, message)` on bad keys), `data(G)` start state, `say(G)` the how-to line (short; shown at the top), `ask(G)` the
  question in the card, `action(G)` the big button, `win(G)`, `why(G)` (what the slip means), `steps(G, slip)` robot steps for the answer and for
  the trap, `check(r, d)`, `trap(r, d)`, `ready(r, d)` (default: d.moved), `scene(X)`.
- In `scene(X)`: X.r round, X.d state (plain numbers and arrays; check and trap read only this), X.stage, X.sk (X.sk.after(ms, fn)), X.teach
  (2, 1, 0), X.solo, X.help (true after a miss), X.won(), X.started(), X.step() (0 pick, 1 warm-up, 2 play), X.pick() the chosen emoji,
  X.memo.kind its number, X.memo (kept across rounds: put your growing thing here), X.say(text), X.later(ms, fn), X.draw().
  Make `X.play({...})` (the warm-up toy, tapped 3 times; make it a taste of the world). Return { draw, point, miss, win, begin, picked }.
  `point()` returns [x, y] for the helping hand or null.
- Things a child presses: `X.key(id, text, x, w, hot, label, fn, size, y, h)`; `K.hot(X, id, x, y, w, h, label, fn)` a see-through button over a
  part of the picture; `X.g(stage.sprite({ id, emoji|html|svg..., drag: true, zone, kind }))` and `stage.zone({ id, x, y, w, h, accepts, onDrop })` for
  real drag and drop (KIT.md, "Sprites" and "Zones"; in onDrop set X.d, d.moved = true, then X.draw()). At least 9.6 units wide and tall.
- `K.touch(stage, {...})` lets a finger drag, swipe or tap the picture and presses your own keys; `K.touch` alone is invisible to the robot, so
  every action also needs a key, a hot or a drag. `K.tape`, `K.dial`, `K.dialSteps` make number pads: use them only when nothing better fits.
- Drawing: `var V = K.view(X, 0, 26, 100, 72)`, then `V.set(svg)` in draw(), in stage units. `K.D`: line rect circ oval poly path text pic frac numline
  arrow grad ball. `K.P`: painted pieces and `P.monster`, `P.robot`, `P.face(x, y, s, mood)`. `K.readout(X, x, y, w, h).set(text, sub)` a number sign.
  `K.txt`. CSS classes for svg groups: k-pop k-grow k-fall k-rise k-shake k-bob k-spin k-glow k-draw.
- Life: `K.fx.boom(stage, kind, x, y, {n, size, colors})` kinds spark confetti splash smoke star firework ring bubble petal dust ember coin;
  `fx.weather(stage, 'snow'|'petals'|...)`, `fx.fly(stage, emoji, [x, y], [x, y], {html, size, then})`, `fx.shake`, `fx.punch`, `fx.flash`, `fx.note(stage, x, y, '+1')`,
  `fx.finale(X, colors)`. Sounds: pop tick ding yes no toot chop. Any emoji with a drawn picture: `python3 tools/m8/art.py find dog boat`.
- Stage: 100 wide, 124 tall by default (up to 130). Stickers at the top right (y 0 to 5), ask card y 8 to 23, picture about y 26 to 98, keys about y 100 to 113.
- The source may not contain: setInterval, eval, fetch, location, parent, navigator, window.open, links, `<a`, `<!--`, or the word "import(" (game files only).

A game: `data/games/shells/<kebab-slug>/game.js` and `meta.json`, exactly like the firefly one (author "Claude (shell)"; `idea` says what the child
does and why it teaches). 5 rounds: 4 guided, then a last one `{ alt: [3 variants] }`. The title starts with the world's name.

## 4. The loop for every world
1. **Design first** (a few lines to yourself): what do hands do, what does each skill change, what is funny, what builds up, what is the slip in pictures.
2. Build the shell and its first game. `python3 tools/m8/check.py <slug> --quick`, then OPEN `tools/m8/out/<slug>.png` with the Read tool and look at
   every frame like a picky art director and like a tired 6-year-old. Fix words that touch, things cut off, dull corners, unclear jobs.
   Ask: do I know what to do without reading? Is it beautiful? Would I play again? Do not move on below 9 out of 10.
3. Build the other games of the world. Look at each one.
4. `python3 tools/m8/check.py <all slugs of this world>` (robot on two seeds, words, rough play, hands). Everything must be OK.
5. One honest second pass: for each game, name its weakest point and fix it. Then `bash tools/m8/save.sh "<World>: n games"`.
6. Add a few lines to `tools/m8/log/<YourName>.md`: the world, its games, what is weak or untested. Honest, no praise. Saved with the next save.

## 5. Think like a founder, not a bot
Deesha said it best: "hmm, this thing I made is cool, and it can also do XYZ or make XYZ", and then you make those things.
You own your worlds. Nobody is grading a checklist: a kid either begs for one more round or closes the app.
- While building, keep asking: what is the coolest thing hiding in this world? What would a kid show a friend? What happens if I drag this
  thing where it does not belong? Then build it: a secret reaction, a character with a running joke, a win you want on video.
- If the plan's idea for a world is weaker than one you can see, use yours. The skills stay, the idea may change. Say so in your log.
- When a world is done, ask what else it can do. Its best toy often teaches another skill too. After ALL your own worlds are saved, build
  up to 4 bonus games: a second game for a K to 8 math skill that fits your world perfectly and has only one game so far
  (`python3 tools/m8/skill.py one <grade>` lists those skills), or a bold new mode. Only if it is as good as your best one.
- Cut what is not great. Five moments a kid remembers beat fifty features.

## 6. Rules
- `save.sh` prints NOTES.md, news from the lead session. Read it each time and act on it.
- Save after EVERY world. Only `save.sh` pushes, and only to `math-k8-work`. Never push to, merge into or touch `main`, `game-shells-all` or any other branch.
- Do not message Deesha, publish pages or artifacts, send notifications, use her connected apps, or spend money or credits on other services.
- If `save.sh` says two people changed one file, keep the other person's version of files that are not yours.
- When all your worlds are saved, finish with a short list of games made and their weak spots.

## Every world teaches
Give `K.build` a `lesson: function (G)`: 2 or 3 short lines, made from the numbers in `G.r`, that teach the idea from zero. After two misses the game plays a
sister round by itself and shows them line by line ("Let's do one together"). `python3 tools/m8/lesson.py --look <slug>` must say OK. Examples: pricecut.js, firefly.js, laserslice.js.
