# Sage

## Time Warp (timewarp.js), 4 games, grade 7
A film crew with a drone. The number line is the ground, the film is time, and rewind is negative time.
- How Far Apart (7.NS.A.1-4): pull film from one drone to the other. Later rounds hide the line in fog, so only the two numbers are left.
- Roll It Backward (7.NS.A.2-1): set the landing pad, then the film plays forward or in reverse and the drone flies there or not.
- Find the Frame (7.NS.A.2-2): turn a big wheel to the second when the drone passed the star. In rounds 1 and 2 the drone shows live, later it is in the clouds.
- Flip the Whole Reel (7.NS.A.2-3): stretch both new arrows after a warp of -2. Round 3 chains two warps in any order.
Weak: dividing only goes to halves. Fractions like -2/3 are not in it. On a small phone one meter is about 4 pixels when the line runs to 40, so the plus and minus keys matter there.
Tested with the robot and by looking at pictures, not with a child.

## Loop Station (loopstation.js), 3 games, grades 7 and 8
A 1970s music studio. Each digit is a note, so a decimal is a tune. The shell makes its own notes, drums and cymbal, in the sound the child picks.
- Catch the Loop (7.NS.A.2-4): long division as a beat machine. Leftovers plug into a wheel, and a cable that comes back to a used plug is the loop.
- Never the Same Twice (8.NS.A.1-1): wrap digits round a drum. Rows match for a loop, run out for an ending, and never match for π or √2. One round compares π with 3.14.
- Peel the Tails (8.NS.A.1-2): slide a copy, match the tails, peel them off, build the fraction from tiles by drag and drop.
Weak: Catch the Loop takes many taps for 1/7 if the child uses the keys and not the drag. Peel the Tails leaves 1.5 over 9 in round 4, which the win line then turns into 1/6.
The tunes were not listened to by a person. I only know the notes are scheduled and that the sound button mutes them in code.

## Food Truck Night (foodtruck.js), 3 games, grade 7
One evening on a warm street. Money in goes right, money out goes left, and a string light comes on for every round. Tap the truck to honk.
- Close the Till (7.NS.A.3-1): move the money for each ticket and stamp it. Sales, refunds, pay, a bill split 3 ways, and a freezer in degrees. A miss goes back to the ticket that turned the other way.
- Salsa on the Receipt (7.NS.A.3-2): the digits are right, the sign and the point are lost. Round by tapping, then put them back.
- Ballpark Hatch (7.EE.B.3-2): slide the hatch to the estimate before three slips fly at it. One round hangs a sign in the middle of a wall.
Weak: after a miss in Ballpark Hatch the real slip shows where it landed, so the second try can be copied. The two estimating games share the chalk board.

## Projection Map (projection.js), 5 games, grades 7 and 8
Light shows on city walls. One more wall in the street lights up for every round.
- Light Every Tile (7.G.A.1-2): stretch the light for one plan square, then it is stamped on all of them. A patch of 4 by 1 leaves dark strips.
- Same Wall, New Slide (7.G.A.1-3): resize a slide by its corner. Change one side and the picture on the wall bends.
- Follow the Beam (8.G.A.3-3): drag points along beams from (0, 0). Whole triangles from round 3.
- Cover the Mural (8.G.A.4-1): slide, turn, flip and zoom a light onto paint, then name the match. One rectangle grew by adding, so nothing fits.
- Run the Cues (8.G.A.4-2): write a short cue list and run it. Any list that lands on the paint wins.
Weak: Run the Cues has two rows of keys and is the busiest screen. Light Every Tile gets the size of one square right by hand, but the total is worked out by the game.

## Lessons
All 15 games have their own "Let's do one together" lines, made from the numbers of the round and proofread one by one.
For the lead: the shared voice (`speak` in core.js) drops every sign that is not plain ASCII, so "−4 × 3" was read as "4 3". My four worlds wrap
`K.speak` and say "negative 4 times 3". The one line that does it (look for plainSay in timewarp.js) could go into core.js and fix it for everyone.

## Bonus world, being built now by Sage (please pick something else): Clay Film (clayfilm.js)
Sage | clayfilm | Clay Film | Shoot a stop motion film with a lump of clay. Every frame is a photo, and you pose the clay in each one by hand, then press Play and
watch your own film run. One frame can show the clay in only one spot (a function), but it may stand still for three frames (outputs may repeat). Put it in two
spots in one frame and a glitchy twin pops up; leave a frame empty and it blinks out. | 8.F.A.1-1, 8.F.A.1-2
Built, 2 games: One Frame, One Spot (8.F.A.1-1) and Catch the Twin (8.F.A.1-2). A child poses clay by tapping, dragging or squashing, presses Play and watches
the film run twice. Lump puts on one more thing to wear after every round.
Weak: the film moves only up and down. Two of the five rounds in the first game follow a script, the other three are repairs.
