# Lifter 7: row 7 (wand, bank, freethrow)

## Wand Shop (`wand`, 2 games), built from zero
- **The hand:** pull a string of coins out of a bowl. The further the finger goes, the more coins come along (the number travels with it). They drop into their own lane: gold ones, silver tenths, copper hundredths. Ten in a lane spin together and one bigger coin hops to the next lane.
- **The silly thing:** the paid wand turns Mr. Bramble's beard into spaghetti, an octopus, flowers, a nest of chicks, and it stays that way. In the last round he is a frog. Too little money makes a tiny beard, too much a giant one. Everything bought goes into a school trunk that fills up.
- **Count the Change:** in rounds 1 and 2 (and after a miss) his price lies on the counter as coins and the child counts up to 5.00. From round 3 the child makes the change first, then the price comes down on top and everybody sees 5.00 or 4.65 with loose coins.
- A tap on a bowl only lifts a coin and shows the arrow. Coins can be pulled back down. A keyboard adds one coin with Enter.
- Still weak: after a miss in the change game the ten places nearly give the answer away. The word "copper" may be new to a child, but the bowl says 0.01.
- `wand-shop-pay-for-both` has no line in the verdict files. I would call it FAB now.

## Piggy Bank (`bank`, 2 games), built from zero on the common frame
- **The hand:** the money stands on the table in stacks of chunky coins, and every coin says its worth. Grab a stack at the third coin and three come along (slide down for more), carry them up to the mouth. Drag the hammer onto a dime: BONK, ten pennies jump out and stack up.
- **The silly thing:** the shop is Ka-Ching, an old cash register who eats exact prices only. Her eyes follow the money. Too little: her tongue hangs out and her tummy growls. Too much: she swells up and turns yellow. Poke her and she complains. An empty pile lets a moth out. Every toy that is bought dances around the piggy bank.
- **Less on the screen:** a kind of coin that a round does not need stays away, the Break and Join keys and all the small sums are gone. What is left is a second job that only comes when the price is paid (`left: true`).
- **For the lead:** `left` is now off unless a round asks for it. Before, it was on from round 3. I set it for the last two rounds of Break a Dollar. `KIT.md` still says "Default: true once teaching has faded", and that tapping a pile pays: please change it when you do the shelf. The second slip (`smaller_from_larger`, on the dials) is gone.
- Still weak: joining ten pennies back into a dime is not possible any more (it is never needed). On a small phone a coin in a stack is 13 pixels high, so a child may take 6 instead of 5; the number in the bubble says so, and coins can be pulled back out.

## Free Throw Lab, only `free-throw-lab-build-the-experiment` (`sim` rounds in `freethrow`)
- **The hand:** hang one wheel on the rail for every day or shot, drag a brush round the rim to paint the chance, pull a lever: a short pull is ONE trial, slow enough to see what a trial is, a long pull is fifty.
- **One new thing per round:** round 1 opens only the lever, round 2 the paint, round 3 the wheels, rounds 4 and 5 all of it. A round can also say it itself: `set: ['wheel', 'spins']`. The lever stays grey until the machine can run.
- **The slip in the picture:** a needle shows the answer so far. It jumps after every early trial and calms down after 50. Report after 3 trials, and three robots hold up three different answers and quarrel. After 100 they nearly agree. Rain and snow fall when a rain or snow round is won.
- The other four games of the world are as they were; all five played again, clean.
- Still weak: the four empty places on the rail say "up to four". The panels are dark, so round 1 looks a little empty before the first pull.

## Questions
- ASK DEESHA: piggy-bank-exact-change, you grab a stack of coins low to take more of them at once. Is that clear with your finger, or do you want to take them one by one?
- ASK DEESHA: wand-shop-pay-for-both, the further you pull, the more coins come out of the bowl. Fun, or too fiddly when you need exactly 7?
- FEEL: free-throw-lab-build-the-experiment, are the robots who quarrel funny enough for grade 7?

Row 7 is done: 3 of 3 worlds. The shelf test `test_the_shelf_is_up_to_date` waits for the lead's build.

## After the merge
- Piggy Bank: once in a while the first tap on a number wheel was lost in the lesson test, because the wheel lay under a touch layer that was just waking up. The wheels now take taps and swipes themselves. Eight lesson runs in a row are clean.
