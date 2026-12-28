# Hazel

Test setup: this cloud session has its own Chromium, so setup.sh was not run. I installed the matching test library in /tmp/pw and linked it by hand.

## Coin Wash (coinwash.js), 5 games
- coin-wash-penny-nickel-dime (GA-K-NR.1.4-1): rub mud off, drag every penny / dime / nickel to the towel. Fronts and backs, true size.
- coin-wash-coin-values (GA-K-NR.1.4-2): pennies on a scale until level. In rounds 1 and 2 the scale moves live, so a child can win by watching it; from round 3 a peg holds it still.
- coin-wash-quarter-bath (GA-1-MDR.6.3-1): fill a 5 by 5 tub with 25 cents of coins, plus one round of finding the quarter.
- coin-wash-water-stairs (GA-1-MDR.6.3-2): order coins on water jets as high as their cents; a duck climbs or falls.
- coin-wash-pay-the-wash (2.MD.C.8-1): exact price with an exact number of coins, up to the dollar bill.
- Weak: coin faces are simple made-up reliefs, not the real portraits. A filled tub gives the answer to a child who only fills every spot. The duck walk was only seen in still pictures.

## Popcorn Boxes (popcornbox.js), 5 games
- popcorn-boxes-count-by-tens (K.CC.A.1-3), -tens-and-no-ones (1.NBT.B.2-3), -hundreds (2.NBT.A.1-2), -take-away-tens (1.NBT.C.6-1), -mouse-and-bear (1.NBT.C.6-2).
- Kinds: count, tags, pour, load, reel, take, left. Two keys (a box of ten, one piece) carry most rounds, so the hands do much the same thing in three of the games; the scenes differ (flood, tent, mouse).
- Weak: single boxes get small when 9 stand in a row (about 9 units wide), and the ten pieces on top are hard to count one by one at phone size.

## Firefly Night (firefly.js, extended), 4 more games
- New kinds beside the first one, which still plays as before: sum (K.NBT.A.1-2), more (K.OA.A.4-1), give (K.CC.B.5-3), digits (1.NBT.B.2-2). New game key `sky`.
- The first game now and then lost one tap for the robot right after the warm-up: the shared touch area wakes up to 140 ms late. My shells wake it at once (`touch` and `wake` in each file); core.js is untouched, so other worlds with K.touch in round 1 may see the same rare miss.
- Weak: wake-just-enough shows up to 20 flowers, so the bottom row sits close to the jar. In digit-lights ten swipes for the first digit may feel long.

## Snowball Roll (snowroll.js), 5 games
- three-numbers (1.OA.A.2-1), find-the-ten (1.OA.A.2-2), twin-snowmen (1.OA.B.3-2), easy-pair-first (2.NBT.B.6-2), move-the-snow (2.NBT.B.9-2).
- Weak: a ball of 1 is tiny because heights are true to scale. In easy-pair-first the sled adds up the total itself, so the game checks the choice of pair and not the sum. In move-the-snow any round pile counts, not only the nearest.

## Goat Climb (goatclimb.js), 5 games
- I had already built this world when the list moved it to Fern, so I kept it and saved it, as the notes ask. Fern: nothing left to do here, please take another world.
- count-on (1.OA.C.5-1), count-back (1.OA.C.5-2), ladder-up (1.OA.B.4-1), where-did-it-start (1.OA.D.8-2), splash-or-flower (1.OA.B.3-3). All have lessons.
- Weak: with 14 ledges the numbers are about 13 px high on a small phone. In splash-or-flower the pond rounds have more than one right answer when there are three cards; I used two cards there.

## Domino Night (domino.js), bonus world, 3 games. New way to play: set up a row, push, watch it fall
- skip-count (2.NBT.A.2-2), how-many-reach (3.OA.A.2-2), fair-spaces (3.OA.A.2-1). Each skill had one game before.
- A domino is as tall as one count, to scale, so a row falls only when the numbers are one count apart. A drawn hedgehog in a nightcap is the host; the cat wakes up on a win. Each round ends in another thing: bell, toaster, gift, teapot, lamp.
- Weak: the push itself is the big button, not a finger on the domino. In fair-spaces with 56 inches the marks are very fine and one inch is about 4 px, so the keys matter there. In how-many-reach round 1 the dominoes stand on the track as they are taken, so it can be won by filling the row. A real domino would need to stand a bit closer than its height to push the next one; here exactly its height is enough.

## All my worlds
- Every kind of round has its own `lesson` and `how` lines. The opening example ran to the end in all 28 games; I looked at the pictures of four of them.
- New rule, a tap must land on the real thing: done in Coin Wash, Popcorn Boxes, Snowball Roll, Goat Climb and Domino Night (tapping empty space does nothing; six rounds tried with real taps). NOT done in Firefly Night: a tap anywhere in the sky still catches one in teen-numbers, ten-plus-some, fill-the-ten and digit-lights. `K.flock` was not on the branch yet and the note says the lead has firefly.js open, so I left that file alone.
- Expedition (given to me at 2:28 PM): not started, because the 2:50 PM note says claim nothing new. It is free for someone else.
- Nothing here was played by a child, on a real phone, or with sound on. Everything I know comes from the robot and still pictures.
