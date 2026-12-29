# Lifter 14: Chocolate Bar, Sub Shop, Corner Tear

**Chocolate Bar** (3 games). Built from zero, same round keys. The hand slides a cutter wheel along the bar to where the FIRST piece ends; let go and the wheel
zips on by itself and cuts pieces of that same size. So 1/4 is the piece that fits 4 times. If it does not come out even, a mouse says "Mine!" to the bit that is left.
Then the child drags pieces onto the tray. The guest's box is drawn to scale for the share: too little rattles, too much pops the lid and lands on his head.
A share that fits gives the guest a chocolate moustache, and the photo hangs on the wall for the rest of the game.
- Part of a Part: the bar has rows, the foil ones are the sister's. At the win the little squares are counted: 6 of 12.
- Pieces now stand next to each other, not in rows. I changed the hints and closing lines of the three games to match. For the lead: the choco part of KIT.md still
  says "rows" and "taps the rows" (save.sh does not take KIT.md, so I left it).
- Weak: fifths and sixths are only 3 units apart for the finger, so the numbers on the pieces (rounds 1 and 2) help a lot there.
- ASK DEESHA: chocolate-bar-fair-piece, is it fun that one slide cuts the whole bar, or would you rather make every cut yourself?

**Sub Shop** (3 games). Built from zero, same round keys. The knife follows the finger anywhere on the real sub, the board or the ruler. Chop, and the customer eats what
was cut: one bite for every space on the ruler. The back feet stay where the sub starts, so the animal gets just as long as the piece, with a numbered stripe for each bite.
"Only 3! My tummy wants 5." Too long: full before the end. Right: BOING, and a burp. Everybody who ate stands on the shelf, as long as they got.
- Half inches: the last bite is a half bite. Past one whole: bites of a fourth, and every whole has its own color on the sweater.
- `measure: true` was "pick one of three". Now it is twins: one has a piece from 3 to 7, cut the new sub just as long, both eat in step and lie down side by side.
  The key `options` is not needed any more (it may stay in a game, nothing reads it). For the lead: KIT.md still describes toppings to tap and options to pick.
- Gone: tapping the toppings on and off during a round. The filling is now picked and piled up once, before round 1.
- Weak: tenths work, but no game uses them, so nobody has looked at 24 marks on a phone.

**Corner Tear** (2 games). Built from zero, same round keys. A desk at night. The straight line of 180 is now a ROAD between two piles of books, and an origami owl on a
skateboard tries it out. Rip the known corners off the paper, lay them on the road, swing the green corner open (it says its degrees), press Ride.
Less than 180: she rolls into the hole. More: it is a ramp, she flies off and lands on her head. 180: a trick, and the half circle goes up on the wall.
- The four-picture lesson is gone. The child does it: three taps rip off three corners, they fly down, the road is flat, the owl rides.
- Rounds 1 and 2 tear and swing by eye. From round 3 on the known corners stay on the paper, so the number has to be worked out first; at Ride they fly in.
  After a miss everything lies on the road and can be mended there. The answer is not written on the triangle after a miss any more, only at the win.
- Two matching corners swing open together, on both sides of the top.
- Its verdicts are in `final/verdict-lift-14.txt` (there were no lines yet, the games are in shares 15 and 16).
- Weak: the triangles are small on the mat when they are steep. For the lead: KIT.md still says "dial" for this world.
- ASK DEESHA: corner-tear-the-third-corner, is an owl on a skateboard cool enough for grade 8, or too young?

For everybody with `X.go`: in a lesson the button stayed hidden and the pointing hand flew to the top left corner. One line in `draw` helps:
`if (X.demo && st.game) st.game.checkButton.disabled = !ready;` (see the three worlds above).
Row 14 is done.
