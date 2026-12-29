# The last sweep

Tonight 52 older worlds got new hands and about 15 crowded games became clearer. Their builders played them, but a second pair of eyes has not. You are one of 8 sweepers, K = 1 to 8.

1. `python3 tools/m8/final.py 16 --list` shows what is open. Your games are the open ones of share K and of share K + 8: `python3 tools/m8/final.py K 16`, then `python3 tools/m8/final.py K+8 16` (with the number worked out), in the background with a long time limit. A run only plays what is still open.
2. FIX lines: look at the picture, find the reason, mend it small and careful (rules in `FINAL.md`). "AudioContext was not allowed to start" is only the browser: run again. Before you change a world file, `git log -3 -- <file>`: if somebody saved it in the last 10 minutes, wait and pull again.
3. While the robot plays, look at the pictures of the rebuilt games like a child who does not read, and at one lesson each (`python3 tools/m8/lesson.py --look <slug>`):
   is the one job of round 1 clear? Do all words fit on their cards? Is anything on top of something else? Is the math right in the picture (count the things)? Would a miss make a child laugh and understand?
   Mend what is off. No new features now.
4. Rebuilt games need a fresh verdict: change the line in `tools/m8/final/verdict-*.txt` where the game already stands (or add it to `verdict-K.txt`), honestly: `slug | FAB, GOOD or MID | why`.
5. Save with `bash tools/m8/save.sh "Sweep K: <what>"`. Log: `tools/m8/log/sweep-K.md`, 10 lines or fewer: clean, mended, still weak, `ASK DEESHA:` if you need her.
6. Last thing: `git fetch`, `final.py K 16` and `final.py K+8 16` once more, because somebody may have changed a world after you played it. Then stop.

Never touch `main`, `game-shells-all`, core.js, look.js, pieces.js, kit.js. No em dashes, kind words only.
