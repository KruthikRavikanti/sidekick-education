# The game for the mistake, not only for the skill

A skill can have two games about two different mistakes. Today the app offers the one testers liked most, whichever mistake the child made.
With the tags here, the child's own answer decides.

- `mistakes.json`: for 52 skills, each mistake with a few plain words, where it comes from, and examples (problem, what a child with it writes, the right answer).
- `mistakes.py`: `spot` finds the mistake that gives exactly what the child wrote. No model call and no guessing: when none fits, or two would, nothing changes.
- A new game names its mistake in `meta.json` with `"mistake"`. The older game of each skill is named in `mistakes.json`, so its own files did not change.
- `backend/tests/test_game_mistakes.py` runs every example, and checks that no right answer in the skill map or the question bank is ever called a mistake.

## Turn it on
Nothing uses the tags yet. The wiring is ready as a patch, about 20 lines in three files, with its own tests:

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

## What it can not see
- Two of the 52 mistakes only show in a drawing (uneven spaces on a number line, counting every mark as one step). Those games come as the second play.
- An answer that could come from two mistakes, such as 1 for "5 pizzas for 4 friends", names none.
- The examples were written by hand. No real child's answers have been used yet.
