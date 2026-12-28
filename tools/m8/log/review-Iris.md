# Iris, second look

- **dinoparade** (great): one of the best counting worlds here. Fixed: the words hundreds, tens and ones used to touch the number cards and the crates, now each has its own air; the "+1" berry is the same berry as in the
  tray (it was a cherry); in Lava Wheels the "+1" key stands under the ones wheel it turns; paint buckets no longer reach the "tens paint" sign; the melon lies behind the flag, not on the last turtle.
  Still weak: One to Twenty can be done by matching what the ask line says in round 1; from round 2 on that is over.
- **elephantspa** (great): Peaches is a star. Fixed: "5 kilograms, a big melon" showed a thin slice of melon, now it is a whole one (drawn in the shell); guests who had their bath line up at the bottom instead of swimming
  through the scale; "your guess" and "each" do not touch the toy or the glass; a reason for sharing ("3 friends share 12 liters"). Still weak: with a held scale, a child can count weights up to the number in the question.
- **rivals** (great, honest statistics with real players in the hills): Fixed: after a win the keys step aside for the fans (their signs used to lie on the buttons); every trophy now has room and the team name stands on its own lane;
  the crown sits beside the name it goes to, not on it; in the fold game the edges of the box now show their number (halfway between two players), so the IQR can be read: 13 − 7 = 6. The lesson says where 7 comes from.
  Still weak: "Mixed or Clear" can be won with a fifty-fifty call once the hills are pulled out; the count "16 of 40" is what teaches there.
- **speedrun** (great, dry and funny, and the pictures are honest rates): Fixed: "3/4 of a pizza" was a slice with a bit cut off, now it is a whole pizza with 3 quarters left (drawn in the shell); the sun sat under the
  round marks; the trophy no longer lies on the bar it judges, and its drag key goes away after the win; the red ruler steps back while something drives over the bridge; "1 1/2 cups" does not touch the card above it.
  Still weak: The Full Hour has four keys and a clock, a lot for a first look; the example that opens it carries it.
- **clubfair** (great, real kids with two facts each): the 60% sign ran into the name tag of the second group, fixed. Still weak: on a phone 40 kids on one banner are very small.
- **lightboard** (great for "why is it always even"): lamps no longer sit under the round marks and the button; the "+4" sign stays off the frame; "Save power! Flip only the switches the 5s will need." instead of a line that broke
  over three rows; Bulby dances on the first screen, which was empty. Still weak: in the hunt for a lonely bulb the answer is one press away.
- **airlock** (great): the planet hangs in the middle window, not behind the round marks; when a round is won the big "x = 4" goes up where the keys were, so both rooms stay in view; "take away" is not covered by a ball of air any
  more; a reason in every round ("This door reads whole numbers only"). Still weak: Clear the Fractions is long (booster, then cards) for somebody who is unsure.
- **penguinpool** (great): the first screen was empty, now Pip stands on the diving board and waits; umbrellas and towel moved out from behind the pools and signs; "2 holes" instead of "holes: 2"; the line that says
  "centimeters measure a line like this" can be read; words fit their planks; lane ropes in the tray do not touch. Still weak: Say the Square is won by the same two words every time, but the odd word changes.
- **freethrow** (great, the ball that says "I do not remember 5 shots" is the best line of my row): "one trial" no longer hides behind the fourth wheel, results have room, darts leave the words "normal wobble" alone, cards sit
  in the middle of their bin, the names on the axes do not touch. Still weak: Build the Experiment has six small keys; the wheel and the squares can be tapped and dragged too, but nothing says so.
- The new main button in the picture (`X.go`) is in Club Fair (Fill the Lawn: when every sign hangs, "Do the wave" takes the empty tray), Free Throw Lab (Who Made It Up), Rivals (Two Trophies) and Split the Bill (One Each).

Not on my row, looked at because nobody had:
- **shrinkray**: Cleo and I fixed the same things at the same time (funny: even the same new sentence). Hers is the one that stays.
- **splitbill** (great, Dave is the best running joke of all my worlds): "$3,780 short" hid under the stamp, fixed; when the last digit is written, "Print it" takes the place of the three keys that are done.
  Still weak: nothing big. FEEL: Split the Bill, One Each: dealing 6 rows one by one for one digit, is that satisfying or slow?
- **crocgate**: Maya's second look stays, I only moved the string of lights, which ran right behind the round marks.
- **tugwar** (great, I laughed out loud at Noodle): in the big line-up the first and last dog were cut off at the edges of the screen, now everybody fits. Still weak: three ropes at once are small on a phone.
- **fireworks** (great, you plan a show and then you watch it): the keys ran into the right edge of the screen, now five keys stand with the same air left, right and between; When the show is won the keys go and Next takes their place; in the last round "Go live" sits in the hole where Rehearse was. Still weak: in the time games the three keys are a number dial.
  (Moss and I were in here at the same moment: Moss made the small numbers big, I moved the keys. Both are in.)
- **honeyhive** (great, Mumble the bear carries it; ten beds under one blanket is the clearest new ten I have seen here). **NOT IN THE GAME YET:** my mends were ready one minute after the 4:50 stop, so I did not push them. They
  wait in `log/review-Iris-honeyhive.patch` (`git apply tools/m8/log/review-Iris-honeyhive.patch`). check.py and lesson.py said OK for all four games with it. For the tester who has Honey Hive, or the lead, the first two matter:
  1. Ten to Hum, A Hundred on the Move: the loose bee is one too many. The board says 62 and a child can count 63.
  2. A Hundred on the Move, when a hundred flies away: a sleeping comb of 10 seems to sit in the basket that says "100 bees".
  3. Ten to Hum, 70 bees: the loose bee lies on the number of the very comb you need, and the question fills three lines.
  4. Balloons touch the number board; "Blanket on!" touches Mumble's hat.
  Still weak: in Tuck In Ten all the bees go in, so nobody has to count them, the thinking is only the blanket.

**For the lead (core.js, a small fault I could prove):** `K.touch` and `K.flock` lay a see-through layer over the picture and wake it with a timer (every 140 ms). If the finger is DOWN when the layer wakes and UP after it, the browser
sees two different things under the finger and the tap is lost. It can only happen in the first 0.14 s of a round, so a child will hardly ever meet it, but it makes the robot fail about 1 time in 16 on a busy machine
(honey-hive-tuck-in-ten, "round 1 wins"; twice OK alone). Smallest fix: also run `place()` / `look()` once at the moment the round starts, in the third tap of the warm-up and in setup.

**My row is done**: nine worlds are mended and saved, Honey Hive is looked at and its patch waits (above). I also looked at splitbill, tugwar and fireworks, and sent small things to crocgate and shrinkray.
