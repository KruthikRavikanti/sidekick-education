# Finn, second look

- **marchingband** (great): the goose is the best running joke here. Fixed: in One for Every Mouse the row totals (4, 8, 12) hid under the shelf, now they stand free next to their row; street signs in Skinny Street
  had words on the frame; a tap turns the band or takes a drum down only when it lands on the band or on a drum. The prime lesson now says it out loud: "9 is odd. But look: 3 full rows of 3. Composite!".
  Still weak: 51 mice in one line are too small to see (the big 51 on the drum carries it).
- **merchtable** (great): the lesson only told the biggest number, now it shows how to find it: "What goes into 24? Test the big ones on 40: 24 no, 12 no, 8 yes!". Everything else stays, the bat in the empty bags is perfect.
  Still weak: nothing big. The slide area is the whole rack, so any touch there sets a number.
- **penguinslide** (great, and Clementine made it greater while I was playing: swim rings and the little film): Snow Cloud said "Start with 2, 6 go. That makes 0!", which is not true: now "Only 2 at first? Then 6 cannot swim off!".
  A tap on a penguin sends it swimming, a tap on an empty spot calls one in. "Listen again" became "Look again" (no voice). The lesson after two misses showed a plus story for a minus round and a "how many came" story for
  a "how many at first" round: rounds carry a small mark now (minus, start, end) so the lesson picks the same sort. The clapper key sat on the last penguin at the end of Tell It Again, now it steps aside. Snow Drawings round 4 had a slip and a reason that did not fit each other.
- **dwarfmine** (great, Smash the Big Ones is the best zeros lesson I have seen): Full Crates had an empty floor under the board. Now the carts are bigger and whoever ordered the gems waits there: a dragon who falls asleep on
  them, a king in his bathtub, a giant (only his boots fit in the mine), a cake that goes crunch, the moon. A swipe used to tip the ones carts wherever you swiped, now it tips the cart under your finger. The lesson after two misses in
  Smash showed a sum without zeros, now it shows one with zeros. Still weak: the gems in Line Up the Trains are small with five tracks.
- **loopstation** (great, you can hear why 1/7 repeats): two questions ran over the edge of the card, now two lines. "Two tapes with no labels" had labels. Peel the Tails said "Do the tails match? Not yet." while both tapes were
  the very same, now it says to slide the top one. Little words are bigger and out of the needle's way. Dry jokes for the wins ("All filed. π asked for a bigger crate."). A decimal that ends now gets a lesson with one that ends.
  Still weak: 3 leftovers in a row is a lot of tapping for {1/7}.
- **giantshoes** (great; the tape on the nose is my favorite miss of the row): the questions had no reason, now every round has one. Same Boot is a small quarrel between the giant (feet) and a mouse (inches), and both are right.
  In the Shoe Shrinker a king wants 8 shoes on the carpet. In Made to Size a cat wrote the tags, and when a button is as big as a cat, the cat comes to compare. The Right Tool talked about a hallway in rounds without one; its labels ran
  into the picture and the tree sat on the shelf. Each game has its own win lines now. Taps count on the shoe and on the reel only. Still weak: the boot is stretched to fit and looks like a clown shoe (we like it).
- **powerbank** (great, the plug that asks "percent of WHAT?" is the clearest percent error I know): the toaster nobody invited now does all the guessing in Percent Error, sits on its guess, and has an excuse for every miss.
  The lesson in Find the Whole said "So 10% is 5 photos" without a reason, now it cuts the percent into equal pieces ("80% is 4 pieces of 20%. 40 ÷ 4 = 10 in each piece. 5 pieces fill it up"). The Converter says every step when it is done
  (it said "30% is 18. The answer is $84"). The last round of Pack It now says the answer. In One Move the test row no longer turns green before the child is sure in the rounds without help. The big name no longer runs through the face on the cover.
  Still weak: steps of 0.01 with the finger need a steady hand on a small phone; the plus and minus keys help.
- **snowroll** (great; Jasper looked too, his fixes stay): "Let it slide!" and "Roll it home!" did not slide or roll. Now the sled really zooms off with penguin and your hat on top and comes round again, the golden ball rolls home and
  bonks the house ("Bonk! The chimney sneezed."), and after a bumpy pair penguin sticks upside down in the snow. Shorter questions with a reason ("Snow for the party! 18 + 35 + 12. Which two ride first?"), how-to lines that fit on one line.
  Still weak: 27 + 40 first is not a bad idea at all in round 2 of Easy Pair First; the game kindly insists on 27 + 13.
- **govival** (great; Jasper looked too, his fixes stay): every win said the same line, now the whole town has an opinion (your dentist liked it twice, Grandpa: "HOW DO I TURN THIS OFF"). The joined film strip covered the words "your strip",
  "1 more waves" is "1 more wave", the long caption 2 × 2 × 2 × 2 × 2 stands in the picture only and no longer breaks in two in the question. "−9 phones? Those are ghosts." stays the best miss of the row.
  Still weak: in wave 4 the phones are thin lines; that is the point of 81, but nobody can count them.
- **mammoths** (great, the best use of a finger in this whole team: you ARE the mouse, and the herd really bumps and squeezes; I chased 15 of them for a while and 13 went in): every herd has a small reason now (soup, bath time,
  haircuts) and the win line finishes it ("8 mammoths in one bathtub. SPLASH!"). Still weak: with five pens the last two mammoths need patience, the signs help.
- **pulsecrew** (great, a map, a clock and a rate in one): the question never asked anything ("Hit it."), now it is "The bass drops on beat 5! How long a strip hits it?" and the speed stands on the card, named "pulse".
  Still weak: a strip that is one meter off cannot be mended without going back along it.

**Where I am now:** done. My row, then mammoths and pulsecrew: 44 games. Last check of all 44: check.py --quick and lesson.py clean. Snowball Roll, Go Viral and Power Bank had a second look by Jasper at the same time, his fixes are in.
Not tested by a real child, and I only saw still pictures of the sled ride and the ball that rolls home, never the movement itself.

FEEL: Snowball Roll, Easy Pair First: the sled zooms off after every win (about 2 seconds). Fun each time, or too long by round 4?
FEEL: Go Viral: Grandpa and the dentist comment after every win. Funny to a 12 year old, or trying too hard?

## For the lead
- **Please fix in kit.js, it touches every game with a fraction in `win` or `why`:** the green and orange answer bar is a flex box, so a line such as `{3/11} loops, √2 never loops. Only ...` falls apart into columns.
  In `Game.prototype.feedback` write `this.back.innerHTML = '<span>' + rich(text || '') + '</span>'` (keep it empty when there is no text). See Loop Station: Never the Same Twice, round 4, after a win.
- `demo()` in core.js picks the sister round by `kind` and by the NAMES of the round's keys. When two sorts share a kind and keys (plus and minus stories, start unknown and change unknown), the lesson can teach the other sort.
  A round can carry an extra key to tell them apart (see penguin-slide-tell-it-again, `minus: 1`). A `sort: 'minus'` key read by core.js would be cleaner.

