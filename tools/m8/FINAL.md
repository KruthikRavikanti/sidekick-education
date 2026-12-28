# The last test

All 455 skills have a game, and every world had its second look. Now every single game is played once more, from start to finish, with the shared pieces as they will ship. You are one of 12 testers.

1. `bash tools/m8/setup.sh` if `node_modules` or the browser is missing (see README.md and BRIEF.md, "Set up").
2. Run your share **in the background with a long time limit, and look at it every few minutes**: `python3 tools/m8/final.py K 12 > /tmp/final.txt 2>&1`. About 60 games, 15 to 25 minutes. A second run only plays what is still open.
3. For every line with FIX: look at the picture (`tools/m8/out/<slug>.png`), find the reason, mend it in the game or in its world file, small and careful, and run `python3 tools/m8/final.py K 12` again.
   A word check, a layout note, a lesson that does not reach the answer: all of these are real for a child. "AudioContext was not allowed to start" is only the browser: run it again.
   Never change `core.js`, `look.js`, `pieces.js`, `kit.js`, `kit.css` or the robot. If the reason is there, write it in your log under "For the lead" with the game and what you saw.
   Several games of one world may be in other shares: when you mend a world file, play all games of that world once (`python3 tools/m8/check.py --quick <slugs>`).
4. While the robot plays, look at the pictures of your games like a child would: is it clear, is it beautiful, does every word fit? Mend what is truly off. No new features, nothing risky: this is the last day of a great project.
5. Save often: `bash tools/m8/save.sh "Final K: <what>"`. Log: `tools/m8/log/final-K.md`, short: clean, mended, still weak. Then sign `tools/m8/PARTY.md` (2 lines) and stop.

Never touch `main` or `game-shells-all`. No em dashes in kid text. Kind words only.
