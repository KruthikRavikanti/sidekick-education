# Kai

Setup note: the container already had a browser, so I did the steps of setup.sh by hand with @playwright/test 1.63. That version puts a
service worker blocker into the sandboxed page and every game then "throws" one error. I wrapped that line in try/catch in my own /tmp copy only.

## Flag Shop (flagshop.js), 4 games
- Paint It Twice (5.NF.B.4-2), Cut a Patch (5.NF.B.4-3), Big Banners (5.NF.B.6-1), Glitter Coat (5.NF.B.6-2).
- The plan's idea held for the first one. The others got their own job: a cutting mat of 1 square unit with a strip, a banner in pieces, a model drawn by hand.
- Weak: Big Banners shows the numbered boxes only with help, so in the last round a child may count small boxes on a phone. In Paint It Twice the
  child learns to drag the number tiles from the hand in round 1 only. No real child has played these.
- Secret: pat Nibbles the goat. The fifth pat makes him eat the words.

## Ice Palace (icepalace.js), 4 games
- Fill the Room (5.MD.C.3-1), Penguin Movers (5.MD.C.4-1), Stretch the Stick (5.MD.C.4-2), Two Rooms (5.MD.C.5-3). Host: Queen Brrr, a yeti who licks ice.
- Two Rooms takes any two rooms that cover the palace once, not only the ones on the labels.
- Weak: in Stretch the Stick the three sticks are not to scale with each other (a foot is 30 centimeters), so an ant, a coin and a shoe show the size.
  In Penguin Movers sliding to an exact number over 20 is fiddly with a big thumb; the + 1 and - 1 keys help. Blocks taller than 4 layers would get small.
- Secret: pat the queen five times.

## Shape Club (shapeclub.js), 4 games
- Who Gets In? (5.G.B.3-1), True or Busted (5.G.B.3-2), All the Bands (5.G.B.4-1), Rooms in Rooms (5.G.B.4-2). Host: Bo the bouncer, shades and all.
- A trapezoid means just 1 pair of parallel sides here, as in the sample answer of 5.G.B.4-1. If Sidekick ever uses the other definition, change `fits`.
- Weak: in True or Busted the card says whether the rumor is true, so the child shows why but does not judge it first. Rooms in Rooms is a lot of
  dragging in the last round (6 signs). Small marks on six guests in a row are only just big enough on a phone.
- Secret: tap Bo. He scans your nose, then his sandwich.

## Beat Lab (beatlab.js), 3 games, grade 6
- 3 for Every 2 (6.RP.A.1-1), Part or Whole (6.RP.A.1-2), Line It Up (6.RP.A.1-3). Real drums made in the browser; everything the child builds loops
  while they build it. Each round adds a layer (hats, bass, chords, lead), so round 5 is a whole track.
- Weak: I could not listen to it, only read the code: someone with ears should check the mix and the volume next to the soft music (which it turns off).
  The four number chips can be guessed one time in twelve. In Line It Up the numbers under the snare line are tight at the narrowest stretch.

## Lessons and spinning
- All 11 games made before the news now have their own lesson lines, and the ice blocks in Penguin Movers and Stretch the Stick can be spun with a finger.

## Bonus world: Worm Choir (wormchoir.js), 2 games. A song made of fractions.
Kai | wormchoir | Worm Choir | A MUSIC MAKER WHERE FRACTIONS ARE NOTES. Singing worms are as long as their fraction. Lay them on a log, tap one to change its note, press Sing and WATCH: a bouncing ball runs along the log and every worm sings for exactly as long as it is. A hole in the bar is an awkward silence with crickets; a worm that hangs over the end slides off the log, screaming. Verse and chorus must last the same but may not be copies. | 4.NF.B.3-2 5.NF.A.1-2
- worm-choir-verse-and-chorus (4.NF.B.3-2), worm-choir-end-together (5.NF.A.1-2, its second game).
- Any two different sums win in Verse and Chorus; the same worms in another order count as a copy.
- Weak or untested: I could not hear the voices, so someone with ears should check that the aah is funny and not harsh. Worms of 1/12 are small (7 units)
  but they are only looked at, never dragged. In End Together a child can find the size by eye from the shining lines; the count still has to be made.

## Second pass on my 15 earlier games
- Every one has `how` and `lesson` lines now, and most asks tell a small story (snails who hide in green, an ice couch that needs moving).

## Last check
- All 17 games pass check.py on two seeds and lesson.py with the newest core.js and look.js. I read every win line and every slip line again and
  mended two: a small patch no longer says "more than the whole mat", and Verse and Chorus no longer names worms the child did not use.
- Taps land on the real thing now: ice rooms and blocks, the boxes in Line It Up and the log in End Together answer only when they are touched.
  Swipes that pack the room (Fill the Room) still work from anywhere next to it.
