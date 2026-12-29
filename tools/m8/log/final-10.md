# Final 10 of 16

**45 of 45 games clean on the first run** (`final.py 10 16`), and 45 of 45 again at the end, on the branch with everybody's lifts merged in. I looked at the picture sheet and the opening example of the 36 games that nobody is rebuilding, and wrote a verdict for each: `tools/m8/final/verdict-10.txt`, 21 FAB, 13 GOOD, 2 MID.

**Mended, all small** (every game of the worlds I touched was played again: 28 with `--quick` and its lesson, Shrink Ray's five in full with their lessons. All clean)
- Hype Index, Check the Intern: the opening said four lines at once, and its example needed no fix, so a child never saw the pin move. Now the example is a line that needs mending, two short lines (`like` in hypeindex.js).
- Dwarf Mine, taking away: the words said "tap a dwarf" while the hand hit a hammer. The words now follow the hand.
- Switchyard, painting: the opening was five lines in tiny print. Now two short ones.
- Airlock: the question ended with a lonely "x." on its own line.
- Claw Machine: after a win the claw parked on top of the words "What kids like".
- Ferris Wheel: "7 trains left" stood on a green tent and touched the edge. It has a dark plate now.
- Shrink Ray: the lens jumps back to the shelf at once, so a quick child can grab it again.

**Lifted, both my own MIDs that no other row had**
- **Paragraph Burger** (`burger`, 2 games): the sentences lie on real food. The child drags them in, the bun rides up, and the burger IS the paragraph, with "because" under the bun when it holds reasons. What does not belong is alive: a frog jumps out of the owl burger, a bus honks, and the burger has to be built again. (Before, the stray cards were simply taken away, so choosing everything and pressing twice was enough to win.) Fed customers sleep at the counter.
- **Robot Reader** (`reader`, 3 games): the sentence hangs over a little theater. The child pulls first letters up until they stand tall, and drags a period, a question mark or a comma to its place. Then the reader acts it exactly as written: no stop, and it runs out of breath and falls over; a period on a question, and only a cricket answers; a missing comma, and a catadog walks in; a small i, and the reader is tiny.
All five played in full, lessons and openings looked at, and tried with touch events (pull, push back, tap to pick up and tap to put down).

**Still weak**
- Both of those are reading games. A child who cannot read yet needs somebody next to them. Sentences in the burger are small on a phone when there are four or five of them.
- Robot Reader with a sentence of three rows ("I see a cat, a dog, and a pig."): the reader is a bit small, because the board takes the room.
- The two MIDs that stay in my file, Frog Hops (Fill the Blank) and Ladybug Spots (A New Way), belong to tester 12. For Ladybug Spots: the ways a child already found are nowhere to be seen, so "a new way" is a memory test; if finished ladybugs stayed on a leaf, she could compare.
- Hype Index: price against hype is dry, and five small keys stay five small keys. The dots can be dragged, but the keys look like the main way.

**For the lead**
- `KIT.md` still says "tap" for `burger` and `reader`. The tags in `worlds.json` are new; the shelf build is yours.
- `play.mjs` waits only 20 ms between two drags. Any world where the same thing is dragged twice in a row (a lens, a comma) shows a miss as "solo win" in the picture sheet if the thing glides home. That is the tool. In the two worlds I touched it now jumps home.
- No real phone, no real child, and I heard no sound.

ASK DEESHA: robot-reader-comma-pause, the catadog: funny, or does it make a child leave the comma out on purpose to meet it?

One save met a conflict in `verdict-8.txt` (two of us changed lines next to each other). I kept the other tester's line for Ride Gate and my own for Robot Reader, and `save.sh` pushed it.
