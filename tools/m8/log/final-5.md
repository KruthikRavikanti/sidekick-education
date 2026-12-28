# Final test, share 5 of 16 (45 games)

**Result:** all 45 are clean on the merged branch (`final/5.json`). I looked at the picture and the opening of all 45. Verdicts: `final/verdict-5.txt` (23 FAB, 18 GOOD, 4 MID).

## Mended
- **Slime Lab, Jar Orders:** the opening said "Set that first" after the hand had already set it. The lines come in the right order now.
- **Pixel Pets, Bars and Pixels / Gelato Lab, Scoops:** the opening now uses the numbers of the round (25 pixels make 2 more bars and 5 pixels; a ball holds the dashed box and a third more).
- **Ballpark, Double Play:** in a minus round the opening told the child to go as far as both bases together. Now it says to take one away.
- **Cold Front, Storm Ring:** with two cities the opening said "touches the city". Now: both cities.
- **Stair Castle, Flags:** two opening lines came as one block of four rows. Now one after the other, and "rule + 3" stays on one line.
- **Level the Towers, The Middle One:** with every tower in the row, the card still said "Tap the shortest tower first!". Now it asks: "Shortest to tallest? Then crown it!", which is also true when the order is off.
- **Word Train, Load the Letters:** the letter tiles spelled the answer from left to right in every round (p i g a n t). They are mixed now.
- **Magic Carpet Loom, L-Shaped Floors:** the mice sat on the words "two layers!", and the sign could stick out over the edge. It is on top and inside now.
- **Small things:** "$1" and not "1 $" in Turtle Trek, "start" next to its mark in Hot Air Balloon, "you said" stays in the picture in Launch Line, a shorter last line in Nap Time, bigger ticket words in Bus Stop, "color" in Level the Towers.
- **Fence the Farm:** the check said the pen does not answer. Honest note: the pen did answer on the fence line, but only within 4.5 units, and the robot taps 5.5 away. I made it 6.2 (about 44 pixels on a phone, a finger). The middle of a pen still does nothing, as it should.

## Other games of the worlds I touched
I mended 14 world files, so I also played their 39 other games once (`check.py --quick`, one robot seed and the pictures, not the full test): all clean. Bus Stop, Fence the Farm and Stair Castle were played again after the changes of Final 7 came in, and nine more games of my share after those of Final 1, 4, 6 and 8.

## UNCLEAR
- UNCLEAR: free-throw-lab-build-the-experiment, three new things at once (the wheel, the spins in one trial, how many trials), and nobody says what a "trial" is before the child has to set it.
  I left it alone: hiding the trials until wheel and spins are right would help, but that is a new step and not a mend.

## My four MIDs, not lifted
My task for today says no new features, so I stopped here and left these for whoever lifts them. The ideas:
- **Candy Factory, Three Orders:** the child tips the loose candies into a box by hand until ten are in.
- **Free Throw Lab, Build the Experiment:** one new setting per round. Round 1 only the wheel, round 2 the spins, round 3 the trials.
- **Level the Towers, The Middle One:** the shortest and the tallest hop away together, again and again, until one is left. That is what a middle is.
- **Nap Time, Nose to Tail:** the child lays each block, so a hole or an overlap can really happen.

## For the lead
- **Lines of an opening can come in the wrong order** (look.js, the marks of `how` and `lesson`): a line without `at` gets its place by counting, and can land after a later line that has an `at`. That was Slime Lab.
  I tested all 45 games of my share for it: no others. The other shares are not tested for this.
- **Bus Stop, Fill the Bottom Deck** failed the robot twice in a row while my machine was very busy (seed 7, round 1, the slip was not recognized), then passed 6 of 6 alone and the next final run. I did not find the cause.
  A guess, not proven: `K.touch` switches its area on up to 140 ms after the bell, and a tap that falls across that moment is lost. A child would simply tap again.
- **intro.mjs** taps the warm-up exactly 3 times, so Gelato Lab and Robot Chef (4 and 5 taps) say "did not finish". Both are fine when it taps on; only the tool is short.
- **Word Train, Change One Car** (share 4) has the right letter first in every round. I left it to its tester.
- Word Train is a reading skill (RF.1.3), if you wonder why it is in a math run.

ASK DEESHA: free-throw-lab-build-the-experiment, are three settings too many for one screen?
