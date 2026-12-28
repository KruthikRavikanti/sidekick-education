# Bruno's log

## Melon Ninja (melonslice.js), 5 games
- fair-shares: swipe (or carry the chop hand) to slice; shares land on guests who sit on springs. One round has unfair chalk lines to slide.
- half-and-quarter: the order is only a word; slice, then feed one share to Momo.
- more-shares-smaller-shares: a press with 1 to 8 shares and a balance; round 4 and the last round have two presses (one smaller, one bigger).
- whole-again: drag halves, thirds or fourths back into one melon; later two kinds of slices are mixed.
- half-of-what: cut the same fraction off two melons of different size, or pull a melon out from its piece.
Weak or untested: cuts snap to eighths, so a very sloppy swipe can land one step off. In whole-again the loose slices are drawn at half size and grow when
they land. In the press game rounds 1 to 3 are a choice between more and fewer, so luck helps there. Thirds are only cut by the press, not by hand.

## Stained Glass (stainedglass.js), 5 games
- equal-panes: carry lead strips onto a box window or turn them like clock hands on a round one; every pane throws light with a mouse in it.
- paint-a-third: turn the crank to 1 to 4 equal panes, then paint the share the word asks for (one or more colors).
- same-amount-new-shape: hang a glass in the hole, then swing its loose corner round a hinge until it fits.
- equal-area-mosaic: paint little panes so that every color covers the same area; one bent part is there already.
- name-the-pane: stamp copies of the red pane, then build 1/6, 1/8, 1/4 from number tiles. Two windows have lines that do not show equal parts.
Weak or untested: strips snap to twelfths. In same-amount the choice is between two glasses, so half of the guesses land; the swing is the real work.
The mosaic also asks that each color stays in one piece; that rule only shows up in words after a miss.

## Shadow Puppets (shadowpuppet.js), 2 games
- shapes-inside-shapes: fill a glowing outline with flat shapes, tap to turn. Any set of shapes that fills it wins. Full puppets wake up and move.
- hidden-blocks: a tower in clay of one color; rebuild it from named cubes, boxes, cylinders and cones. A block on a cone slides off.
Weak or untested: turning is by tap only (a small sign says so). The right triangles have no mirror image, they only turn. Blocks are drawn, not spinnable.
Lesson lines are in for all three worlds.

## Penguin Pool Tiles (penguinpool.js), 6 games
- rows-and-columns: pull lane ropes over a pool; a penguin jumps into every square and shows if it got enough room.
- tiles-under-the-snow: only the first row and column can be seen; load rows (or columns) and see if the floor gets full.
- square-units: dig squares out of the ice; the length and the area are both written on the picture. Two rounds match a long thin pool.
- no-holes-no-overlaps: slide loose tiles until each spot is covered once. One round has a tile too many.
- say-the-square: lay the rows, then hang "square" and the unit on a sign.
- lunch-for-every-row: arrays up to 9 by 9; the number that goes round the edge feeds only the edge. A rope splits the rows into easier facts.
Weak or untested: say-the-square gives the number for free (rows are laid with one key), the work is in the words. Lunch uses crates of ten and ones, which is
close to a number pad. Penguins in a 7 by 8 colony are small on a phone.

## Bonus world, done: Whale Band (whaleband.js), 3 games
Bruno | whaleband | Whale Band | A marching band of frogs on a long plank that balances on a whale's water spout. Real weight and place: a frog on 6 pulls like 6, so 8 frogs on 6 pull 8 × 6. The child
puts frog towers on the plank, lets go, and WATCHES: level, and the band plays; tilted, and everybody slides into the sea, tubas and all. | 3.OA.A.4-1 3.OA.B.5-3 1.OA.D.7-3
- the-missing-place (3.OA.A.4-1): 8 frogs on ? against a walrus of 48, or how many frogs on place 7 for 63. Too much pull and the walrus flies.
- two-small-bands (3.OA.B.5-3): 8 on 7 against 8 on 5 and 8 on ?. The slip (only one part) tips the plank. Two rounds leave both places free.
- same-on-both-sides (1.OA.D.7-3): 4 + 5 = 3 + ?, one frog a place. Putting him on 9 tips it.
Weak: the green line under the stage tells a win before the plank has settled. Frogs in towers are small on a phone; the numbers on the plank are about 12 px.
With reduced motion the plank only tilts, nobody slides. Places stop at 10. Near misses (less than 13% off) only drop the top frog.
Reuse idea: the same plank can teach 2 × 6 = 3 × 4 (grade 4 factor pairs) or solving 3x = 12 (grade 6).

## Last pass
- Melon Ninja, Stained Glass and Shadow Puppets now have opening example lines (`how`) and a reason in most asks; the last-round variants mostly keep the plain ask.
- The melon press only answers a tap on the melon itself.
- All 21 games went through the full check.py. Lessons were tested for all 21, then again for two of them after this last pass.
- Never tried by a child or on a real phone. Swipes and drags were tested with a simulated finger only.
