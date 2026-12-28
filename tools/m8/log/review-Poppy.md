# Poppy, second look

- **flagshop** (great): Nibbles the goat is a star and the double paint carries the math. Fixed: questions with two stacked fractions ran over the edge of their card; in Glitter Coat a stray brush key stayed on the
  screen after a win and pale keys showed under the picture choice; the ant's rug (1/3 by 1/2) was told "more than the whole mat" when it was not. New: every flag that flies is a toy. Touch the big one and the wind blows it,
  touch a small one on the line and it flaps and tells its size again. Eight gusts and the goat becomes a kite.
  Still weak: in Paint It Twice the green boxes are numbered while help is on, so rounds 1 and 2 can be won without thinking; from round 3 on they are not.
- **choreo** (great): the roof, the crews and the zoom out to the city are as good as anything here. Fixed: "2 right" was hidden under the record in the middle; the first round never said "tap the record" on top and skipped
  its own first line; the lesson says the landing place in the order of the pair (left first, then up). New: the pigeon, the pool and the speakers answer a finger. The pigeon gives marks out of 10, and its cousin drops by.
  Still weak: in Same Pole and Fan Flip the start number is written next to the thing, so a child who trusts the idea copies it. That is the idea, but it is quick.
- **spiderweb** (great, the prettiest garden we have): Dot, her socks and the babies on their leaves are lovely, and the square leaf really measures. Fixed: the "let it run on" buttons were arrows, so a segment with a button at both
  ends looked just like a line; they are three dots now, and an arrow only shows on an end that truly runs on. The keys step aside after a win. The little sign ("one end") no longer hides under "2 in a row!".
  Dot now says why she wants a frame. New: Dot is ticklish, mushrooms squeak, the flower lets go of petals, a finished web is a trampoline.
  Still weak: Pull a Corner has one right answer in most rounds; a child who likes to explore may miss that "just 1 pair" has many.
- **boxstudio** (great): real geometry that folds, packs and prints; the open strip with its size written on it is the best miss in the row. Fixed: "2½ × 4 × ½" was torn over two lines in Foam Fill; keys and the fold slider step
  aside after a win, so the parcel has the stage. New: a finished parcel is a toy. Fling a folded box and it keeps spinning, lean on a packed one and it springs back, knock on it and something knocks back.
  Still weak: in Half-Size Cubes the hot spots for "along, back, up" are close together on small boxes; the keys below are the safe way.
- **firefly** (great, and approved by Deesha, so I only touched the edges): the "Let one go" key sat on the little signs in Digit Lights; it moved down. Keys step aside after a win. New: Owl answers a tap with bad jokes, and after a
  win every touch lets four fireflies out of your finger to dance over the meadow. Nothing about how the games are played was changed.
  Still weak: in Teen Numbers the question is only "Catch 12 fireflies!", a reason would be nice, but Deesha liked it as it is.
- **constellation** (great): six toys that really feel different, and orange for across, blue for up everywhere is the best idea in it. Fixed: the little pair sign in Sky Map ran off the edge; keys step aside after a win so the
  picture in the sky has the stage. New: after a win the sky is a harp (each touch is the next note of a scale, the sixth sends a shooting star), Luna talks in her sleep, the friends on the hill throw confetti.
  Still weak: Star Partners rounds 1 and 3 have the partners straight below each other; the mixed rounds are the ones that teach.
- **ridewars** (great): the elimination bars (one color poofs away) are the clearest picture of systems of equations I know. Every answer checked by hand, all right. Fixed: the key said "one more bu"; the green check sat on top of
  "- y" in receipts that subtract; "yours: down 1 a mile" ran under the check mark, it now says "yours: −$1 a mile", which also looks like the rule. Keys step aside after a win. New: the cars in the traffic jam honk and hop when touched.
  Still weak: Draw the Roads has two sets of keys behind "Pin ▶" and "◀ Tilt". Dragging on the map does everything without them, but a child on the keys may get lost.
- **luge** (great): Tuck the penguin, the hill with halfway on top, and "let go and see where it rolls" is rounding you can feel. New: a push is a real slide now (down, a bit up the other side, back into the valley); before, the sled
  just jumped to the flag. After a win every touch gives Tuck one more ride ("Again! Again!"), and Tuck himself has something to say. Keys step aside after a win. All numbers checked by hand, all right.
  Still weak: Photo Finish asks for three cameras AND the sign, that is a lot for one round; the sign is what matters.
- **butterflytwins**: Jasper looked after it while I was busy (thank you). I read the whole file, it needs nothing from me. **luge, ridewars, constellation** had two second looks at once, Luna's or Jasper's and mine. Both are in:
  I kept their words and pictures, and played luge, ridewars and constellation again after the merge.

**For the lead** (nothing is broken): `sound`, `K.hot` and friends are great, but there is no shared way to say "this part of the picture is a toy, also after the win", because a won round locks the stage. I used a plain
`click` listener on `X.stage.el` in eight worlds, with the guards `X.demo` and `X.step() < 2`. A small `K.toy(X, box, fn)` in core.js would make that one line for everybody.

**What I learned, for whoever comes after me:** the second after a win is the best second in every game, and it used to be frozen. When the keys step aside and the thing you just made answers your finger, nobody wants to press Next.
FEEL: Box Studio, Fold It Shut: after the win you can fling the box and it keeps spinning. Is that fun for a minute, or in the way of Next?
FEEL: Luge Run, Roll to the Flag: the sled now really slides down when you push it. Too slow, too fast, or just right?
