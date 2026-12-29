# Final test, share 15 of 16 (44 games)

First run: 42 of 44 clean. The other two only stopped at "AudioContext was not allowed to start". I looked at the picture sheet of all 44 and the opening of the ones intro.mjs can film.
Not mine to judge, because their worlds are being rebuilt: Corner Tear, Museum Heist, Station Dispatcher, Treasure Scale. Verdicts for the other 40: `tools/m8/final/verdict-15.txt`.

**Lifted (they were in no row of LIFT.md): Pet Vote and Case Board, two games each. Aquarium is next.** Grow Lab I leave to tester 16.
- **Pet Vote.** The child holds the roof of a tower and pulls it up: one square is one seat. Then everybody runs to sit down. Too few: a cat stands on the roof. Too many: cobwebs. With two votes a square, a square is a bench for two.
- **Case Board.** The child pulls a red string from a note to the photo it points to. Nobody points to Ivy? "I was at the dentist!" A note that proves nothing: "True. But so what?" The right photo without proof: "Says who? Prove it!"
  The notes hang in another order now. In Pin the Proof the proof was always the first two notes, in all seven cases, so a child could win without reading.

## Mended
- **Speedrun, Photo Finish**: the trophy looked like a big orange button with the words "Drag to the faster one". Now it is a trophy.
- **Skate Ramp, Platform to Platform**: the white grip lay on the words "2 over" from the first second. It hangs a little higher now.
- **Hype Index, Wrap the Cloud**: the first example was the bent cloud, although round 1 is a straight one. Now it is a straight one and the line only says what you need for it.
- **Time Warp, How Far Apart**: the opening put three sentences in one tiny line. Now two short lines, one after the other.
- **Wizard Kitchen**: the word on the sack ran out under it.
- **Coin Wash, Croc Canal, Story Mole**: the sign on top kept saying "Rub a muddy coin!" long after the coin was clean (see below).

## For the lead
- **look.js, the sign after the warm-up.** The sign asks `e.target.closest('[data-sk-id]')` after the toy has drawn itself again, so the tapped piece is gone and the sign never moves on. I measured one game of each of the 216 worlds: only those three were really stuck, and I mended them in their own files (the drawing takes no taps).
  `e.composedPath()` instead of `e.target.closest` would mend it for every new world.
- **look.js, the cover plays the win music when the words "did it" stand on it** (`/did it/.test(c.textContent)`). That was the "AudioContext" note of Case Board: not the browser, but a cover that said "find who did it". New words there now. A check for the last card only would be safer.
