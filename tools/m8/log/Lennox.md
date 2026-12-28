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
