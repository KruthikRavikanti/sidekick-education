# Final 2 of 16

**45 of 45 games clean** (`final.py 2 16`, on the branch with the other testers' work merged in). Eight first runs showed only the browser's AudioContext line; seven were clean on the second run, Coin Wash on the third, alone.
I looked at the picture sheet and the opening example of all 45. Two openings (Paint Roller, Quilt Shop) start with pages the child turns, so `intro.mjs` waits there; I saw their pages, not the whole example.

**Mended, all small** (sister games of every world I touched played once with `--quick`: 16 of 16 clean)
- Clean-Up Crew: two suns in one sky, now one. "drop here" is bigger. The tiles no longer start with pale yellow on pale basket.
- Back in Place: the words on the axes (x, y, up is plus) were too small to read.
- Food Truck, Ballpark Hatch: the example said "13 × 5 = 65, put the hatch there" and the hand went to 66. Now the hand parks on the estimate in every round.
- Hot Air Balloon: "cliff top: 0" sat where the balloon floats. It is at the end of its line now. (Another tester made the same mend first; theirs is the one that stays.)
- Ice Cream Truck: the key "10 cones" showed 5 cones. A key now shows as many cones as it says.
- Paint Roller: with 2 or 3 turns the wheel rolled off the picture and "?" stood alone on a line.
- Mystery Lunchbox: "all 2 trays" is "both trays".
- Piggy Bank: the hand covered the count, and Break glowed while the line said to tap pennies. Now Break glows only when it is the next thing to do (rounds with help).
- Rivals, Rope and Fold: two jobs on one screen. It now says "first: mean", "then: share", and the second one is pale until the pole stands straight or it is used. The opening line no longer skips to the ropes.
- Shape Workshop: "3 sides." is now "Make a pet with 3 sides!", and "0 square" is "0 square corners".
- Stream Stats: a lonely "t" on its own line.

**Still weak** (reasons in `tools/m8/final/verdict-2.txt`: 23 FAB, 14 GOOD, 8 MID)
UNCLEAR: rivals-rope-and-fold, the mean and the MAD are still both on one screen. The words help, but hiding the ropes at the bottom until the pole stands straight would be better. (Mended: they come down then, round 1 has only the mean, and the first fold round is lined up already.)
UNCLEAR: paint-roller-turn-after-turn, turns, π and "across" come at the same time, and in round 3 the wheel becomes the unknown.
UNCLEAR: candy-factory-open-a-box, fill the bag and then set two dials: a child may think the first job was the whole job.
ASK DEESHA: clean-up-crew-halfway-mark, sorting less or more than a half into two bins: is that hands-on enough for you, or a quiz in costume?

**For the lead**
- Croc Canal, Line Up the Barges (not my share, not touched): after the warm-up the sign says "Push the barges to the wall." with no arrow to the second line ("set the mouth"). The step after "Pick" also starts with "Then", so I think `look.js` counts it as the warm-up. Rivals had the same, and a second sentence in `intro` fixed it there.
- `intro.mjs` stops with an error in worlds without a warm-up toy (Bug Picnic). I used a copy with a check and did not change the tool.

**After the merge** (`core.js` had changed too): the 7 games of my share that others had touched were played again in full, and 5 of my mended games and 6 sister games with `--quick`. All clean. A second merge touched Chocolate Bar and Shape Workshop: played again, clean.
The first save met a conflict (balloon, wheel, party wall). I kept the versions already on the branch where two of us mended the same line. After a conflict `save.sh` says "nothing new" and does not push, so I ran its own push line once by hand, to `math-k8-work` only.

What I did not do: I did not lift my 8 MIDs (note of 5:45 PM). My own task says mend, add nothing new, and stop, so they wait for whoever takes them; the idea for most of them is in the verdict line. No real phone, no real child, and I heard no sound.
