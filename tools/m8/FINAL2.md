# The last test, second half

Shares 9 to 16 have not been played yet (`python3 tools/m8/final.py 16 --list`). You take ONE of them: the number K in your task. Everything in `FINAL.md` holds, with these changes:

- Do only your share: `python3 tools/m8/final.py K 16 > /tmp/final.txt 2>&1`, in the background with a long time limit, looked at every few minutes. A second run only plays what is still open.
- **Skip the worlds that are being rebuilt right now** (their builders test them): fence, garden, hills, blockzoo, munch, pizza, candy, movers, stickers, hotel, clocktower, socks, jelly, tiny, blanket, duel, dragon, towers, wand, bank, freethrow, lunchbox, machine, pitstop, shootout, recycle, wordlab,
  and since 6:23 PM also: oven, picnic, snip, balloon, giftwrap, eggs, dispatcher, lemonade, smoothie, mixer, kitchen, scale, choco, deli, corners, heist, vending, junk, snail, stage, gallery, rescue, drive, zip, dayline.
  Do not mend them. If one of them shows FIX, write it in your log and go on. The same for downhill, trackmeet, scoutreport, rivals, choreo, icepalace, ridegate, turtletrek, snowball, splashzone, pulsecrew, paintroller, staircastle: somebody is making them clearer.
- Verdicts for all games of your share that are not on that list: `tools/m8/final/verdict-K.txt`, `slug | FAB, GOOD or MID | why`, and for a MID the one idea that would lift it.
- `intro.mjs` cannot film every opening (worlds without a warm-up toy, or with four taps). That is the tool, not the game.
- **When your share is clean and time is left, lift your own MIDs** if the idea is small enough to build well in half an hour (see `LIFT.md` for how). You are allowed to. Save each one, then stop.
