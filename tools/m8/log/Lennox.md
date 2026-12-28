# Lennox

## Laser Slice (laserslice.js), 2 games
- laser-slice-boxes-and-pyramids (7.G.A.3-1), laser-slice-round-glass (7.G.A.3-2). Real 3D: every slice is worked out from the solid, then the camera swings to face it.
- Three modes: `cut` (aim the sheet), `neon` (laser is set, bend a tube to the slice), `pour` (turn a glass, the water top is the slice).
- Weak: all sheets run front to back, so corner cuts of a cube (triangle, hexagon) cannot be made. "Slide" by key is less clear than by drag. Not tested on a real slow phone.

## Gelato Lab (gelato.js), 2 games
- gelato-lab-cones (8.G.C.9-2), gelato-lab-scoops (8.G.C.9-3). All vessels are to scale and fill by true volume; three times too much really floods the counter.
- Modes: `fill` (measure in a cup, or pull up a block of 1π cubes), `count` (line up cones or balls, pour them all), `stretch` (pull a cone to the right height).
- Weak: every number is a friendly one, no decimals for π. The block for radius 9 has very fine lines on a small phone. The empty round dots at the top right are hard to see on this light sky.

## Laser Harp (laserharp.js), 3 games
- laser-harp-angle-pairs (7.G.B.5-1), laser-harp-parallel-rails (8.G.A.5-2), laser-harp-same-shape (8.G.A.5-3). Fog hides the string that gives the answer away; strumming lifts it.
- Modes: `pair` (open a fan of light), `rails` (drag angle glass to the partner corner, or set it with the fan), `tri` (swing two beams, one locked corner, make a different shape on purpose, sort by shape).
- Weak: the strings do not play true pitches (the shared sound has a fixed set of notes). In "break" any move wins once, by design, so that round teaches but does not test. No algebra angles such as 2x + 10.

## Mural Wall (muralwall.js), 3 games
- mural-wall-odd-shapes (7.G.B.6-1), mural-wall-sliding-proof (8.G.B.6-1), mural-wall-square-corners (8.G.B.6-2). Paint fills the true area: too much floods the street and the scooter, too little leaves bare wall.
- Modes: `cover` (stretch papers, cut one in half), `order` (fill a tank to the area), `slide` (four tiles in a frame), `pour` and `hinge` (squares on the sides), `third`, `poles` and `sort` (is this corner square?).
- Weak: in `cover` the sheet does the multiplying, so the numbers are only tested from round 3 on. No circles or half circles. The slide round has four right answers and accepts all of them. The hinge answer is always 90, so it is used once.
- Kit note: the robot presses a key at most 20 times per step, so keep traps under 20 taps of the big key.

## Second pass on all four worlds
- Every round kind has its own lesson lines ("Let's do one together"), checked with lesson.py. In the two sorting rounds the help after a miss now shows the numbers, not the answer.

## Bonus world: Shadow Sculptor (shadowsculpt.js), 2 games, done
Lennox | shadowsculpt | Shadow Sculptor | 3D BUILDING WITH LIGHT. Mole only sees shadows. Tap to stack real 3D cubes on a stage you can spin, switch on two lamps, and the statue throws two shadows on two paper screens. Two statues can have the same shadows and a different number of cubes, because some hide. Then pack a statue into a glass box: every cube hops over, and the hidden ones have no seat if you forgot them. | 5.MD.C.3-2 (volume = all the cubes, also the hidden ones) 5.MD.C.5-2 (V = B × h)
- shadow-sculptor-the-hidden-cubes (5.MD.C.3-2): `shadow` rounds (stack N cubes so both screens fit) and `pack` rounds (a glass box with a seat for every cube; any box with the right number of seats wins).
- shadow-sculptor-fill-the-glass (5.MD.C.5-2): `fill` rounds, floor or front given, pull the glass to the right number of layers.
- Weak: the stage is 3 by 3, so statues stay small. In shadow rounds the spin stops where the screens would turn away. Stacks go to 4. The fill game has one move (pull), the variety is in the floors.

## Third pass on all five worlds (after the 2:12 and 2:22 PM news)
- Every ask now has a small reason (the duck wants a pool, the goalie wants a giant, the statue moves house), and every round kind has its own `how` lines for "Watch one first!".
- The robot sometimes reports "AudioContext was not allowed to start" when four checks run at once. One at a time they are clean.
