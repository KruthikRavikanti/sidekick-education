# Otis, second look

- **robotchef** (great): the food was nearly too small to see in the long orders, because the row of numbers did not fit. New layout: piles stand tall and narrow, signs and brackets no longer
  cover each other. A little "first" tag sits on the box that cooks first while help is on. Every order has a short reason now ("3 guests each want 4 and 6"). "Watch one first" has its own words in all three games.
  Still weak: with two signs a child can guess the order and undo; the broken box and the mess on the plate are what teaches then.
- **downhill** (great): the best use of a graph here. Fixed: the top gate in the fog no longer hides under the header; tables in Lift Race do not give the answer for 1 away any more (they show 2 and 4, not 1 and 2);
  "times" and "plus" wheels have the same arrows as everything else. The "Watch one first" lines are the builder's own, saved while I was reviewing, and they are good. Still weak: Lift Race has a lot on the screen for a small phone.
- **streamstats** (great, and very funny): the dial and the screen carry their names now, the number on the screen always fits the hour on the dial, grammar ("1 fan", "cookies depend on trays"), a brighter
  picture for Loud Eggs, "Watch one first" for the wires (the other three shows have the builder's lines). Still weak: What Leads? is the easiest to win by swapping two plates; the running rig is what teaches there.

- **snowflake** (great, the prettiest wins of my row): when the paper opens, the keys step aside and one big ribbon says what was found ("4 lines of symmetry"). It used to sit on the Undo key.
- **popcornbox** (good): a reason in the take-away questions ("Your friend wants 30 of your 70. How many are left?"), sums never break over two lines, a tap must land on a box or on the cart. The boxes a child
  starts with always carry their number. Still weak: Crates of 100 is five times nearly the same thing.
- **tightrope** (great): the end posts used to cut the first and last number on small phones, so the rope is a little shorter now. Every sum in Big Jumps has a story. On the rounding hill the step counts moved off Ella's
  hat to two signs under the hill, and the grip no longer covers the number. A tap must land on Ella. Still weak: Knots and Spaces is short once you know the trick (one knot less than spaces).
- **trackmeet** (great): "lower half" and "upper half" were hidden behind the runners' feet; they stand in front now. Still weak: Camera Crew asks for three things at once, the most reading in this world.
- **beetlemuseum** (great, my favorite idea of the row: a beetle lies down on the line and shows how long it really is): fractions in all the words are written one number above the other, like on the brass tags.
  In "how much longer" the long beetle no longer covers the short one. Still weak: Back to Bed has many beetles to put away, seven or eight in one round.
- **scoutreport** (great): when the balls share out their points after a win, a sign says so ("the same points, shared fairly"), because it looked as if those were the real games. A drag has to start on a ball.
  One Wild Night no longer gives the rule away in its later questions. "3 below, 1 above" no longer runs into the numbers next to it. Still weak: a tag can be guessed on two lines; the last round has three.

**Next for me, when my row is done: the bonus worlds that are on nobody's row** (fireworks, pulsecrew, mammoths, boxspy, clayfilm, teachbobo, wormchoir, stopmotion, marblemill, marblemayhem, snowglobe,
crankorgan, boandflo, clockwork, shadowsculpt, switchyard, whaleband, dewlock, domino, goosetuba, splashzone, ghostpin, goorun). If you take one of these, write it in your log.

**For the lead (look.js, one small fault):** the sign at the top of round 1 takes the first TWO sentences of `say` as the opening (`gateN = 2`). A world whose `intro` is only one sentence ("Pick your crew.")
loses the first sentence of its real how-to line in round 1, and if that line has only one sentence the sign stays empty (Marble Mayhem had that; its builder fixed it, like Stream Stats and Track Meet).
Still one sentence today: capsules, choreo, freethrow, hypeindex, planelab, rivals, tastetest. Fix there: `intro: 'Pick your crew. Tap the record 3 times.'`, or count the sentences of `intro` in look.js.
