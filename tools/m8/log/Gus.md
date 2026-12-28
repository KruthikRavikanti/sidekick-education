# Gus

## Pixel Pets (pixelpets.js), 4 games
- Tenths in Pixels (4.NF.C.5-1), Bars and Pixels (4.NF.C.5-2), Pull the Light (5.NBT.B.7-2), A Bit of a Bit (5.NBT.B.7-4).
- My change to the plan: the pixels the child lit hop together into a pet made of exactly that many pixels, for wins and for misses.
- Weak: in Pull the Light the screens of a product over 1 are small on a phone (about 9 px a pixel). The point keys are small arrows; the sign can be tapped or swiped too.
- Weak: 25 pixels one by one is a lot of taps in Bars and Pixels round 2 (2 bars and 5 pixels is the short way). Not tested with a real child.
- Note for the lead: on this machine Playwright 1.63 throws inside the sandboxed frame when a context has serviceWorkers: 'block', so I ran the checks with a local stand-in without that option. No repo file changed.
- Later: Pip, a pixel cat, is the host now, and round 1 to 4 of Tenths in Pixels show what a bar and a pixel are worth.

## Ferry Dock (ferrydock.js), 5 games
- Load Every Ferry (4.NBT.B.6-1), Send the Fleet (4.NBT.B.6-2), Full Boats Only (4.NBT.B.6-3), The Spyglass (5.NBT.B.6-1), Build the Deck (5.NBT.B.6-2).
- Five different jobs: share trucks, buses and cars; send 100, 10 or 1 boats; only a full boat sails; a pier to scale with a zoom lens; an area deck to scale.
- Weak: in Load Every Ferry the loads on 6 ferries are tiny colored blocks; the number on each ferry's board carries it.
- Weak: in The Spyglass with 256 boats the blocks of ten are 3 units wide, so a finger lands near it and the +10 and -10 keys do the rest.
- Weak: Full Boats Only is easy to finish by swiping until the boat will not go. That is the idea, but it does not ask the child to write r 3 alone.
