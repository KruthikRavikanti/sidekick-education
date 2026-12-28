# Gus

## Pixel Pets (pixelpets.js), 4 games
- Tenths in Pixels (4.NF.C.5-1), Bars and Pixels (4.NF.C.5-2), Pull the Light (5.NBT.B.7-2), A Bit of a Bit (5.NBT.B.7-4).
- My change to the plan: the pixels the child lit hop together into a pet made of exactly that many pixels, for wins and for misses.
- Weak: in Pull the Light the screens of a product over 1 are small on a phone (about 9 px a pixel). The point keys are small arrows; the sign can be tapped or swiped too.
- Weak: 25 pixels one by one is a lot of taps in Bars and Pixels round 2 (2 bars and 5 pixels is the short way). Not tested with a real child.
- Note for the lead: on this machine Playwright 1.63 throws inside the sandboxed frame when a context has serviceWorkers: 'block', so I ran the checks with a local stand-in without that option. No repo file changed.
