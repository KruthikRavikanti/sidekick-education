# The lesson library

One hand-written, checked lesson for every skill in the skill map (1,533: 871 math, 662 reading).
Written here first; moved into Sidekick later. Nothing here is served to children yet.

## Order
Grade by grade, math and reading together: K math, K reading, grade 1 math, grade 1 reading, and so on
through grade 8, then Algebra 1, Reading 9-10, Geometry, Algebra 2, Reading 11-12, Precalculus.
`tracker.csv` lists every skill in that order with its status (todo, drafted, done).

## What a library lesson is
A lesson script in the same shape as `engine/lessons/*.json` and the writer's script (engine/prompts/writer.md),
built on one example problem instead of a real child's page:

- No child's name anywhere, and no `kid` field. Sidekick says "you".
- `source`: `{"label": "A problem like yours", "title": <short topic>, "problem": <short example>, "kid_answer": "",
  "answer": <the answer>, "open": true}`. The player shows a "?" in sun yellow where the answer goes, and the answer
  at the end (slip "fixed"). Same as a "from_start" lesson.
- Opens: "Here is a problem like the ones on your page." Never says the child skipped, missed or got something wrong.
- The skill's common slip (skill map `common_misconception`) is the trap the first kid turn walks into, and is shown as
  something lots of kids do, never as something this child did.
- The recipe: Your page, You try (kid), Watch, Your turn (kid, hands on a piece), A trick, Finish it (kid, gives the
  final answer). About two minutes; shorter lines for K to 2.
- Title says what the child gets to do. No `next` (no game is named).

## How each lesson is checked
1. `python -m backend.lessons.library.tool check <file>`: the checker (facts, turns, words, banned words), then the
   robot plays it three times in a real browser (right answers, a slip first, an upright phone) and a contact sheet of
   every turn and the end is made.
2. The sheet is reviewed against engine/prompts/review.md (all ten questions, read the "from_start" way).
3. Fixes, then check again until it passes and reads well. Then `tool done <id> <note>`.
4. A second review pass over each finished grade.
