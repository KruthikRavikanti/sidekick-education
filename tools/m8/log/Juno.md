# Juno

Note on setup: this machine already has a browser and Playwright, so I linked them instead of running `setup.sh`. The newer
Playwright prints its own error when service workers are blocked inside the sandboxed page, so my local link leaves that option out.

## Star Mail (`starmail.js`), 5 games, grade 8
- Shipping Labels (8.EE.A.3-1), How Many Times? (8.EE.A.3-2), Join the Engines (8.EE.A.4-1), Match, Then Add (8.EE.A.4-2), Calculator Code (8.EE.A.4-3).
- Weak: in Join the Engines there are six small keys under the grid (dragging is nicer). Match, Then Add only has engines one apart,
  so 5 x 10^6 + 4 x 10^4 is not covered. Powers in the plain text lines (win, why) are small characters.
- Untested: real fingers on a real phone, and sound.

## Downhill (`downhill.js`), 5 games, grade 8
- How Far in One? (8.EE.B.5-1), Lift Race (8.EE.B.5-2), Gates in the Fog (8.EE.B.6-1), Night Groomer (8.EE.B.6-2), The Start Hut (8.EE.B.6-3).
- The graph is the mountain: snow fills the space under the line. A snowman, Gary, is built one piece a round and skis away in the last one.
- Weak: How Far in One? has six small keys (dragging the flag and the pole is nicer). Lift Race has two small charts, so its labels sit close
  to the handles on a phone. Gary is small at the bottom right until the last round.
- Untested: real fingers, sound, screen readers.

## Ride Wars (`ridewars.js`), 4 games, grade 8
- The Same-Price Spot (8.EE.C.8-1), Draw the Roads (8.EE.C.8-2), One Color Gone (8.EE.C.8-3), Write the Rules (8.EE.C.8-4).
- Weak: Draw the Roads gives the start of each road and asks only for the tilt (Downhill: The Start Hut has both). Crossings land on
  halves, so estimating to a tenth is not covered. In One Color Gone a wrong choice of add or take away is not scored as a miss.
  In Write the Rules the price tiles go beside named vehicles, so the main trap is the two totals.
- Same system with endless solutions (one road on top of the other) is not covered.
- Untested: real fingers, sound.

## Growth Check (`growthcheck.js`), 4 games, grade 8
- Bar or Rope? (8.F.A.3-1), Make It Bend (8.F.A.3-2), Film the Story (8.F.B.4-2), Caption This (8.F.B.4-3).
- The film strip is the graph. In Make It Bend any film with unequal steps wins, so children make their own examples.
- Weak: Bar or Rope? asks for three frames before the drop, which is the longest round here. The rate in Caption This for things
  that go down reads "-2 cm change each hour", a bit stiff. The little faces in the rumor film are tiny on a phone; the number on top carries it.
- Untested: real fingers, sound.

## Bonus world, being built now by Juno (please pick something else): Zero-G Hall (zerog.js)
Juno | zerog | Zero-G Hall | REAL INERTIA. Inside a space station nothing stops by itself. Strap signed thruster cans on a runaway sandwich, let go and WATCH: it only hangs still when the pushes add up to 0, else it sails off. Then ride an office chair with a fire extinguisher: time only moves when you blast, your speed is the sum of all blasts, and every second adds it to your place. | 7.NS.A.1-1 7.NS.A.1-2 7.NS.A.1-3 (second games)

## Zero-G Hall (`zerog.js`), my bonus world, done: 3 games, REAL INERTIA, grade 7 (second games)
- Stop the Sandwich (7.NS.A.1-1), Cans Off (7.NS.A.1-3), Chair Pilot (7.NS.A.1-2).
- Chair Pilot: time only moves when you blast. Pull the chair (or tap a number) and one second plays: speed + blast, then place + speed.
  A miss in the other two sends the snack off, and it comes past again on the other side, because the hall is a ring.
- Weak: Chair Pilot asks for planning (slow down in time), so it is harder than the plain sum. From round 3 on there is no ghost of the next
  second until a miss. Speeds over 10 run off the speed line. In Cans Off, 5 taken away reads "- 5" while the can says "+5".
- Untested: real fingers, sound. The pull was tried with a mouse in the test browser only.

## Later passes on my four worlds
- Every kind of round has its own lesson lines and its own opening example lines. Most sums got a reason (ships and letters, rides on one bill).
- Idea changed from the plan: in Star Mail, adding is a nose cone that closes on the cargo; in Downhill the graph is the mountain itself.
