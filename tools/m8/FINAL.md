# The last test

All 455 skills have a game, and every world had its second look. Now every single game is played once more, from start to finish, with the shared pieces as they will ship. You are one of 8 testers, K = 1 to 8, and there are 16 shares. **Do share K first, and when it is clean, share K + 8 too** (`final.py K 16`, then `final.py K+8 16`).

1. `bash tools/m8/setup.sh` if `node_modules` or the browser is missing (see README.md and BRIEF.md, "Set up").
2. Run your share **in the background with a long time limit, and look at it every few minutes**: `python3 tools/m8/final.py K 16 > /tmp/final.txt 2>&1`. About 45 games a share, 20 to 25 minutes. A second run only plays what is still open.
3. For every line with FIX: look at the picture (`tools/m8/out/<slug>.png`), find the reason, mend it in the game or in its world file, small and careful, and run `python3 tools/m8/final.py K 16` again.
   A word check, a layout note, a lesson that does not reach the answer: all of these are real for a child. "AudioContext was not allowed to start" is only the browser: run it again.
   Never change `core.js`, `look.js`, `pieces.js`, `kit.js`, `kit.css` or the robot. If the reason is there, write it in your log under "For the lead" with the game and what you saw.
   Several games of one world may be in other shares: when you mend a world file, play all games of that world once (`python3 tools/m8/check.py --quick <slugs>`).
4. While the robot plays, look at the pictures of your games like a child would: is it clear, is it beautiful, does every word fit? Mend what is truly off. No new features, nothing risky: this is the last day of a great project.
   **The question that only a careful eye can answer:** watch the opening of each game (`cd tools/m8 && node intro.mjs <slug>`, then look at `out/intro-<slug>.png`). Can you say what to do in ONE short sentence, and why it works in another?
   Deesha watched one of ours and still did not get it, because two numbers changed at the same time (Chair Pilot had a speed and a place; now it is just start + blast = where you stop). If a game asks a child to hold two new ideas at once,
   first try to fix it with words or by hiding the second number until later. If that is not enough, write `UNCLEAR: <slug>, <what a child would not get>` in your log. That line is worth more than ten clean runs.
   **Verdicts:** for every game of your shares one line in `tools/m8/final/verdict-K.txt`: `slug | FAB, GOOD or MID | why`. The top of NOTES.md says what the three words mean.
5. Save often: `bash tools/m8/save.sh "Final K: <what>"`. Log: `tools/m8/log/final-K.md`, short: clean, mended, still weak. Then sign `tools/m8/PARTY.md` (2 lines) and stop.

Never touch `main` or `game-shells-all`. No em dashes in kid text. Kind words only.

## When both shares are clean: lift your MIDs

See the top of NOTES.md (5:45 PM). You named the idea that would lift the game, so you build it. One game at a time, full check and lesson after each, then update its verdict line ("GOOD | was MID, the child lays the blocks now").
