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
