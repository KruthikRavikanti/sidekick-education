# The game for the mistake, not only for the skill

A skill can have two games about two different mistakes. Today the app offers the one testers liked most, whichever mistake the child made.
With the tags here, the child's own answer decides.

- `mistakes.json` (fractions, the first 23 worlds) and `mistake_tags/<world>.json` (the other 77 worlds, one file each): for 205 skills, each mistake with a few plain words, where it comes from, which earlier skill it grows out of (`comesFrom`), and examples (problem, what a child with it writes, the right answer).
- `mistake_tags/<world>.py`: the rules for those worlds. A new world brings its own two files, so nobody has to edit a shared one.
- `mistakes.py`: `spot` finds the mistake that gives exactly what the child wrote. No model call and no guessing: when none fits, or two would, nothing changes.
- `together` reads all the misses of one page at once, and `misses` (which the app asks) uses it. A mistake seen twice counts. A mistake seen once counts only when no more of the other misses speak against it: a miss where that mistake would have led to another answer we know. This halves the names given to a child who is only careless.
- A new game names its mistake in `meta.json` with `"mistake"`. The older game of each skill is named in `mistakes.json`, so its own files did not change.
- `backend/tests/test_game_mistakes.py` runs every example, and checks that no right answer in the skill map or the question bank is ever called a mistake.

## Turn it on
Nothing uses the tags yet. The wiring is ready as a patch, about 20 lines in three files, with its own tests. It was made for `main` at c4b723b (December 31, evening). If `main` has moved since, add `--3way`:

    git apply backend/games/mistakes-wiring.patch
    python -m pytest backend/tests/test_game_mistake_first.py

It does two things:
1. The card, Play and "keep practicing" offer the game about the child's own mistake first. After that game is finished the other one comes, as before.
2. When a game is written for an upload, the writer starts from the world that plays out that mistake. It is told what the mistake is about in a few plain words, never the child's answer.

## Put the new worlds on the shelf
1. Add every entry of `backend/games/kit/shells/worlds-new.json` to `worlds.json`.
2. Run `python -m backend.games.shelf`, then `python -m backend.games coverage`.
3. Load the games: `python -m backend.games seed --workers 1`.

Until step 2 is done, `test_game_shelf.py` says that some worlds have no tags. That is expected.

## How well it works (measured December 31, 2026)
120 worksheets, 6 problems each, written by someone who saw neither the games nor the rules. Each page has 3 answers with the mistake, 2 right answers and 1 careless slip.

| | before the repairs | now |
|---|---|---|
| The page is offered the game about its mistake | 94 of 120 | 110 of 120 |
| The same, with the wiring switched off | 25 of 120 | 25 of 120 |
| One answer with the mistake is named | 143 of 360 | 206 of 360 |
| A right answer is called a mistake | 0 of 240 | 0 of 240 |
| A careless slip gets a name | 3 of 120 | 3 of 120 |
| The wrong mistake is named | 1 | 1 |

The three named slips are fair: 5/6 ÷ 1/3 = 5/18 really is multiplying where the problem divides.
Three small rules were added after this was measured (7^2 = 14, 40 - 10 = 50, and a take-away story with its sum written under it).
What it still misses is mostly wording: "Is Leo right?", choose A or B, true or false. It says nothing then.
On `main` as it was that evening (c4b723b), with those three rules and the patch: 111 of 120 get the right game, 209 of 360 answers are named, and still no right answer is.
With the rule that a new game is not set in a world the child was just in, a game written after the child played the one on offer comes from another world. That is meant to be so.
The sheets came in as text, so this does not measure how well a photo is read.

## What it can not see
- 4 of the 396 mistakes only show in a drawing. Those games come as the second play.
- 114 of the 396 mistakes were picked by hand, because the skill map's own slip already had a game or its Eedi note was about something else. `from` says which.
- An answer that could come from two mistakes, such as 1 for "5 pizzas for 4 friends", names none.
- The examples were written by hand. No real child's answers have been used yet.

## Found on the way, not changed
`intake.same` and `intake.num` (backend/lessons/engine/intake.py) also mark real homework, and they drop signs. `mistakes.py` works around it; the homework marking still has it:

    same('<', '>')                    True
    same('-6x - 8', '-6x + 8')        True
    same('2 x 8 + 7', '2 x (8 + 7)')  True
    num('-1 1/2')                     -1/2
    num('3 4/0')                      stops with ZeroDivisionError
