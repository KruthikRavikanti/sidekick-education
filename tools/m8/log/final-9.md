# Final test, share 9 of 16 (tester 9)

**45 of 45 clean on the first run**, no FIX at all, and 45 of 45 clean again at the end with everybody's mends and lifts merged in. I looked at the picture sheet and the opening of the 31 games whose worlds nobody was rebuilding. Verdicts: 18 FAB, 10 GOOD, 3 MID. After the lift below: 19, 10 and 2.
14 of my 45 have no verdict from me, because their worlds are being rebuilt or made clearer: duel, dragon, freethrow, jelly, movers, pizza, ridegate, munch, staircastle, trackmeet, wand, and from the 6:23 PM list drive, vending and stage.

## Lifted: Capsule Machine, Fair Slices (was MID, four plus and minus keys)
- **The hand now:** pull the knob round the rim, every click is one more slice, and all slices stay equal. The capsules (or the faces of the die) hop out of the dome onto the slices. Then tap or stroke the gold ones.
- **The slip is a scene:** cut only two slices for eight capsules, and the six without a slice stand in front, pout, and want to speak to the manager.
- **Round 3 is its own job now:** the lopsided wheel itself is cut with a round knife, until no slice is bigger. A second cut in the same place heals it.
- Changed in game.js: round 4 is 2, 1 and 4 capsules (was 2, 3 and 5, ten pulls were long), the questions of rounds 1 and 3. The skill and the slip are the same. All three last rounds were played one by one, two seeds each.
- Only the `wheel` kind in capsules.js changed. The other four games of the world were played again.

## Mended
- **Snowball Roll, Hat on Top:** the line said "stack the snowballs", but the example only slid the hat. Now the hand stacks the three balls first.
- **Hype Index, Call the Price:** "Called it. To the dollar." also came up for fans in a line and pairs in stock. Now "Spot on."

- **Hype Index, after the merges:** my replay found a crash in the opening example of Call the Price, Hang the Drop and Rope Off (`G.r.ans[1]` was read for every kind of round, and most kinds have no `ans`). Tester 11 had found and fixed it at the same time, so theirs is in.
  Worth knowing: the quick check says OK to this, only `lesson.py` sees it. After any change to `how` or `lesson`, run `lesson.py` for all games of the world.

## Still weak
- Fair Slices: the opening example takes 18 seconds, the lesson after two misses about 30. The numbers under the dome ("3 gold, 5 blue") are small on a phone. In the last round the line under the lopsided wheel says "equal slices" as soon as they are equal, a small giveaway.
- Paragraph Burger and Robot Reader are my two MIDs. Tester 10 is lifting both, so I left them alone.
- GOOD, and one idea away from FAB: Melon Ninja More Shares (a swipe should do the cutting, it is plus and minus today), Shrink Ray Build a Lens (three times plus slice), LED Wall Between the Posts (two quiet keys under a strong picture).
- FEEL: capsule-machine-fair-slices, is pulling the knob round the rim fun, or does a finger cover the slices you want to see?
- FEEL: constellation-comet-hops, six hops and a long opening. Is that calm or slow?

## Not tried by me
A real phone, a real thumb, a real child, any sound, a screen reader. My "hand" was a mouse in the test browser that drew circles on the rim.
