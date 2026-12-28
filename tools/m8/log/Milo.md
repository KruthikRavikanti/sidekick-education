# Milo

## Slime Lab (slimelab.js): 3 games
- Blurp, a pet slime with goggles, is the host. He grows a little each round, drinks what is left over, and fills the whole lab at the end. Tap him and he hiccups.
- Tiny Cups (5.NF.B.7-1): one tank and a row of cups just as wide, so height is the amount. All cups change together, then pour. A cup of 4/3 is taller than the tank.
- Jar Orders (5.NF.B.7-3): stories of both kinds (how many jars, how much in each). The child sets both the count and the size. Jars keep the color of the tub they came from.
- Drop by Drop (5.NBT.B.7-3): 0.1 liter is a drop, ten drops a tube. Size a pouch in drops, then fill pouches. One round shares over 4 pouches, one uses drops of 0.01.
- Weak or untested: Tiny Cups can be solved by trying sizes until the pour fits, and the cup label says the fraction. Drop by Drop finds the quotient by filling and counting, so a child does not have to work out 9 first, and answers stop at 9 pouches (4.5 ÷ 0.15 = 30 is too many to show). Not played on a real phone.

## Speedrun (speedrun.js): 6 games
- Land speed trials on a salt flat for things that should not be fast: a bathtub, a couch, a shopping cart, a snail, a toaster. The crowd starts as one uncle and grows.
- One Second Flat (6.RP.A.2-1): drag a laser gate to where it is after 1 second, then it runs in real time and the picture freezes at 1.0.
- Pit Talk (6.RP.A.2-2): deal gear out, then drag words into "4 tires per car". The game draws what the sentence says, so 4 cars per tire looks silly.
- Photo Finish (6.RP.A.3-3): cut two runs down to one unit and compare on a judges' strip; or cut out one unit and lay as many as asked.
- Plank the Crack (6.RP.A.3-6): bridge a crack with planks in another unit, then drive. Too few: brine. Too many: road to the next town.
- The Full Hour (7.RP.A.1-1): lay road pieces until the clock is full. Build the Sign (7.RP.A.1-2): wind the clock, then put number and units on a road sign. 4 tanks per hour and 1/4 hour per tank both count.
- Weak: Photo Finish picks one of two at the end (but only counts with both runs cut to one unit). Build the Sign lets the child wind to 1 and count, so it checks meaning, not the division. In Plank the Crack rounds 1 and 2 show the planks to scale, so a careful eye can cover the crack without the rule; after that they are hidden until Drive.

## Split the Bill (splitbill.js): 4 games
- A late dinner, a waiter who has seen it all, and Dave, who had the lobster and never has his wallet. He pays at the very end, in nickels.
- One Each (6.NS.B.2-1): long division with bills in rows, one column for each person. A full row is one each. A place where nobody gets one needs a 0 stamped; leave it out and the digits slide together.
- Trust Nobody (6.NS.B.2-2): let everybody pay what Dave says into a jar, see if it reaches the bill, then stamp PAID or NOT YET. A stamp on an empty jar does not count.
- Place the Point (6.NS.B.3-2): slide the point and the kitchen serves that many bowls. Same Coins (6.NS.B.3-3): moving the point is changing coins; change only the price and a gumball costs 12 dollars.
- Weak: Place the Point gives the digits (36 × 25 = 900) and only asks for the point. Same Coins stops at 16 rows, so 7.2 ÷ 0.06 = 120 is not in. The stamp in Trust Nobody is one of two, held up by the count.

## Bonus world, done: Goo Run (goorun.js), 2 games
Milo | goorun | Goo Run | The game from the ads, but real. A crowd of little slimes runs up a road in the sky. Steer them with a finger through one of two gates, × 4 or + 4, and the crowd really becomes that many: × makes packs in their own colors, + brings a few new ones. Then every slime looks for a seat: empty seats, or a pile on the roof that squashes the bus. | 3.OA.D.8-1 4.OA.A.2-3
- Pick the Gate (3.OA.D.8-1): two-step stories, one pair of gates for each step. All four operations are in. The slip (stopping after one step) is pressing All aboard after the first gate.
- More or Times (4.OA.A.2-3): every order mixes "times as many" and "more". The same operation both times leaves empty seats or a squashed boat.
- It moves with requestAnimationFrame and SVG groups, up to 72 slimes. With less motion on, it jumps to the end picture.
- Weak: the crowd does the arithmetic, the child only chooses the operation. Two gates twice is 4 ways, so luck can win one time in four. Only tried with a simulated finger, not on a slow phone.

## Added to my three worlds
- `how` lines for "Watch one first!" and `lesson` lines for every kind of round, and a reason for every multiplication in Place the Point.
- Taps land on the real thing: a row of bills, a row of coins, the pile of gear. Swipes still work anywhere on the table.
