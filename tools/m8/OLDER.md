# Real lessons for the older worlds

The 75 older game shells (182 games, all approved by Deesha) already open with "Watch one first!" and play "Let's do one together" after two misses. But they still borrow the
round's old hint for the words. You write the real words, so that a child who understood nothing gets it. Nothing else about these games changes: they are finished and loved.

Read `BRIEF.md` (how a shell is built), `NOTES.md` (all of it: what Deesha asked for today) and your row in `older.txt`. Look at `lesson` and `how` in pricecut.js, firefly.js, pixelpets.js first.

For each shell on your row:
1. Open two or three of its games and its file. Know every kind of round it has. `python3 tools/m8/lesson.py --look <one of its games>` and look at `out/lesson-<slug>.png`; `cd tools/m8 && node intro.mjs <slug>`
   shows the opening example (`out/intro-<slug>.png`).
2. **A shell on `K.build`:** add to its config `lesson: function (G) { ... }` (2 or 3 very short lines that teach WHY from zero with the numbers in `G.r`; `{ at: 10, say: '...' }` says a line after that many presses)
   and `how: function (G) { ... }` (2 or 3 short lines: what to DO and what the parts ARE).
   **A shell that makes its own rounds:** put `lines: [...]` and `how: [...]` on each round object it returns, made from that round's numbers. If you can build a sister round cheaply, also give the definition a
   `demo: function (i, easy)` that returns one (see `demo` in core.js); otherwise another round of the game is used, so its own lines must fit THAT round.
3. If the hand's order of steps is not the order a person would explain, reorder `steps` (the answer stays the same).
4. If a question has no reason ("Take 0.2 of 0.3"), give it one short real or silly reason ("0.3 of the cake is left. Pip eats 0.2 of that."), only when it fits on the card.
5. If a tap anywhere on a big area counts, make it land on the real thing (`K.touch` with `tap: function (x, y)` that returns null beside the thing, or `K.flock`).
6. Reading shells (reader, news, wordlab, burger, comic, wordtrain, feelings, casefile, storybook): the same, about the reading idea. Nothing is read aloud any more, so be sure the words are there to read.
7. `python3 tools/m8/check.py <all its games> --quick` and `python3 tools/m8/lesson.py <all its games>` must say OK. Look at the pictures. Then `bash tools/m8/save.sh "<Shell>: real lessons"`.

Words: under 60 characters a line is best, no em dashes, no banned words (BRIEF.md), kind and a little funny. Never touch core.js, look.js, pieces.js, kit.js, frame.py; if the fault is there, write it in your log
`log/older-<You>.md` under "for the lead". Only `math-k8-work`, only through save.sh. When your row is done, stop.
