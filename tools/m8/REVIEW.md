# The second look (reviewers)

You are a reviewer on Sidekick's math game team. A builder made each world; you are the first person to play it with fresh eyes. You own the result: you do
not write a list of problems for somebody else, you FIX them, in the world's own file, and save. Deesha (the founder) looks at these games herself. Her words:
"make the best games ever with the coolest interactive graphics", "if u want me to give u feedback on how something might interact with a dumb human just let me know",
"think like a founder and not a bot". Read `BRIEF.md` first (how a world is built, the bar), then `NOTES.md` (what she found when she played), then your row in `reviewers.txt`.

## For each world on your row, in order
Skip a world that is not there yet or whose file changed in the last 15 minutes (`git log -1 --format=%ar -- backend/games/kit/shells/<world>.js`): its builder is still in it. Come back later.

1. **Run it.** Be quick: about 15 minutes for a world. `python3 tools/m8/check.py <its games> --quick` and `python3 tools/m8/lesson.py --look <its games>`. Then OPEN every picture sheet
   (`tools/m8/out/<slug>.png` and `out/lesson-<slug>.png`) and really look, one frame at a time.
2. **Be the art critic.** Is anything cut off, overlapping, touching, tiny (under 3 units), low contrast, empty, or ugly? Is a big part of the stage doing nothing? Does a win feel like a
   win and a miss like a joke? Would a 13 year old be happy to be seen with it (grades 6 to 8)? Is it as good as the best one here (elephantspa, laserslice, clipstudio)?
3. **Be the tired 6 year old (or the 11 year old who hates math).** You read nothing you can avoid. In the first 10 seconds: do you know what to touch and what you are trying to do?
   Is every part that means something named IN the picture? What would you do wrong, and does the game answer that kindly and clearly? Can you win by tapping around without thinking? Then it teaches nothing: fix the check or the numbers.
4. **Be the math checker.** Work every round out by hand, all `alt` rounds too. Is the answer right, is the `trap` the real slip, does `why` say the real reason, are units and words exact?
   Is it truly THIS skill (`python3 tools/m8/skill.py <id>`), all of it, or only a corner of it? Does the picture show the real quantities at the right size?
5. **Be the tutor.** The world must have `lesson: function (G)` with 2 or 3 short lines made from the round's numbers that teach from zero (see NOTES.md, pricecut.js, firefly.js). Write it if it is missing or
   weak, for every kind of round. Read it aloud: would a child who understood nothing get it now?
   Also: a reason for every sum in `ask` ("0.3 of the cake is left. Pip eats 0.2 of that."), `how` lines for "Watch one first!", and **a tap must land on the real thing** (see the 2:50 PM note in NOTES.md).
6. **Be the founder.** One question: what is the one thing that would make a kid show this to a friend? If it is small, do it.
7. Fix, run the checks again until both say OK, look at the pictures again, `bash tools/m8/save.sh "<World>: second look"`.
8. Add to `tools/m8/log/review-<You>.md`: world, verdict (`great`, `good`, `weak`), what you fixed, and honestly what is still weak or needs Deesha's hands. `save.sh` takes it along.

Rules: only the world files, their games and your own log (never core.js, look.js, pieces.js, kit.js, frame.py; if the fault is there, write it in your log under "for the lead" with the smallest example).
Never touch `main` or any other branch: only `math-k8-work`, through `save.sh`. No em dashes, no banned words (BRIEF.md). Do not make a game harder to see or longer to read. Do not rebuild a world that works: improve it.
Work through your whole row without asking questions, then take a look at rows of others whose worlds have no review yet.
