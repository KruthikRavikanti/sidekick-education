# Magnus

## Elephant Spa (elephantspa.js): 2 games
- Gram, Kilogram, Liter (3.MD.A.2-1): drag weights to a pan or jugs to a shelf, then let go. A kilogram against a paper clip launches the clip; a 100 liter barrel in a bottle floods the stage. One round reads a tub marked in 2s.
- Bath Time Stories (3.MD.A.2-2): five kinds of one-step story (compare, groups, put together, share, take away). The world plays the child's own number.
- Weak or untested: guessing 1 gram or 1 kilogram is close to a two-way choice in rounds 1 and 3 (the count of weights makes the others harder to guess). Barrel and jug are not drawn to true scale (100 liters is drawn about 13 times a liter). Only one round reads a scale, and it is for liters, not grams.
- Shared kit note: a black cat emoji (cat + black square) is not joined by the picture check, so avoid it.

## Magic Carpet Loom (carpetloom.js): 4 games
- Split and Sew (3.MD.C.7-3): pull the missing patch, or snip a carpet and seat one mouse on each square. L-Shaped Floors (3.MD.C.7-4): slide two carpets over an L; both full length means two layers, and the mice counted twice float down on parachutes. Four Pieces (4.NBT.B.5-2): yarn balls on an area model to scale. The Second Row (5.NBT.B.5-1): number reels next to the carpet, 694 weaves only 2 of 20 rows.
- Weak or untested: in Four Pieces and The Second Row the sign adds the parts, so the last adding step is shown, not done. In The Second Row the width and the height of the carpet have different scales (rows are true to each other). Reels go up by one a tap, a 9 is nine taps or one long swipe.
- Tip for others: `art(p)` is also called for the front page with `p.H` 74 (the stage is 124), so `if (p.H < 100)` can paint your own hero there when your host emoji has no drawn face.

## Sheepdog Rope (sheepdog.js): 4 games
- The Missing Side (3.MD.D.8-2): pull a square, a rectangle or a hinged three-sided pen until one rope closes; the same rope lies straight below, cut into its sides. Same Rope, More Grass (3.MD.D.8-3): the rope is locked, the pen changes; one round turns it round (same grass, shortest rope). Rope and Grass (4.MD.A.3-1): order both numbers, Biscuit lays them, swapped numbers wrap the rope nearly twice. Pens in the Fog (4.MD.A.3-2): the clue is rope or grass, so the child picks the rule.
- Weak or untested: Same Rope has few positions per round, so a child can find the answer by trying them all (that is the point of the game, but it is not a test). Pens hold at most a few sheep in the picture, not one a square, except when the goal is a number of sheep. Rope and Grass uses number keys and sliding signs.
- Trap for others: a css class such as k-bob on a group that also has a transform attribute throws the picture to the top left. Wrap it: `<g transform><g class="k-bob">`.

## Beanstalk (beanstalk.js): 4 games
- The garden sits on the shell of Boulder, a tortoise as big as a mountain. A copy is a whole small bean, a leaf is 1: the two tools make "times" and "more" look nothing alike.
- Write What Grows (4.OA.A.1-2): drag tiles, the bean grows as the sign says. Times as Tall (4.OA.A.2-1): slide a cloud to where the bean will stop. How Many Copies? (4.OA.A.2-2): stack copies until both are level; later rounds hide the tops in clouds. More or Times? (4.OA.A.2-3): two pots at once; one round makes 12 in both ways.
- Weak or untested: in More or Times the child builds copies, so the product 40 is shown by the picture, not worked out. In Write What Grows the numbers are in the sentence, the thinking is × or + and what goes first. Money and shells are drawn as beans with a name on the pot, not as coins or shells.

## Lessons
- All four worlds now have their own `lesson` lines for every kind of round, checked with lesson.py (14 of 14 clean).
- Fix worth copying: if you listen to `click` on a drag sprite and compare it with the last `pointerdown`, let a click with `e.detail === 0` through. That is the lesson's hand.

## Claimed: my bonus world (nobody else please)
mammoths | Mammoth Roundup | LIVE HERDING. A herd of huge woolly baby mammoths wanders in a snowy valley, and they are all scared of one tiny mouse. Your finger IS the mouse: they run from it, bump, squeeze through gates. Get the right number into each ice pen, then close the gates and count. | 3.OA.A.2-1 (fair shares) 5.NF.B.4-1 (a fraction of the herd)

## Mammoth Roundup (mammoths.js): bonus world, 2 games, LIVE HERDING
- The finger is a tiny mouse. The mammoths really run from it (flee, bump, slide along walls, squeeze through gates), about 60 frames a second in the test browser with 20 of them. Counts on the signs follow the herd live.
- Fair Pens (3.OA.A.2-1): the whole herd in equal pens. "One each!" sends one to every pen while the round still helps. Part of the Herd (5.NF.B.4-1): 2/3 of 12. "Line up!" makes 3 equal rows, a tapped row marches in.
- There is a quiet way for a child who cannot drag (and for the robot): tap a sign to call one in, tap a mammoth in a pen to send it out.
- Weak or untested: only tried with a simulated finger, not by a child or on a real phone. Getting an exact number by herding alone takes a while with 20 mammoths; the signs and taps are there for the last ones. In Fair Pens a child can level the numbers by eye without thinking of the division. Pens 5 and up show only a number on the sign.
- Reuse idea: the same herd can do odd or even (pens of two), tens and ones, or ratios by color.

## Turtle Trek (turtletrek.js): 3 games, taken over from the lead session's list
- Kelpie, a sea turtle as big as a bus, leaps along one rope of buoys that is an even number line. The child builds the hops, then writes the answer on number reels.
- Hop the Clock (4.MD.A.2-3): hour hops and minute hops, forward and back. The reels allow 3:75 and the game answers it. Big Units, Small Units (4.MD.A.2-1): both units on one line. Equal Hops (4.MD.A.2-2): stretch one hop to 1.25, all hops stretch, hop once for each thing.
- Weak or untested: two jobs in one round (hops, then the number), so it is longer than my other games. In rounds without help the line has no small numbers, the child counts marks. Small hop labels can crowd when four or more short hops stand side by side. Miles and temperature are not used.
- All my worlds now have `how` lines for "Watch one first!".

## For the reviewers (2:50 PM rule: a tap must land on the real thing)
- Not changed yet in my worlds: the drag areas of Magic Carpet Loom (patch, scissors, L floor), Sheepdog Rope (the wall), Beanstalk (cloud, copies), Turtle Trek (the rope) and the tubs in Elephant Spa jump to wherever the finger lands, not only when it starts on the handle.
- In Mammoth Roundup the mouse also jumps to the finger. A tap does need to hit a mammoth, a row or a sign.
- The numbers of all 133 rounds were worked out a second time with a separate script: no differences.
