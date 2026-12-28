# Ziggy: real lessons for the older worlds (dragon to recycle)

- **Dragon Daycare** (3 games): the lesson counts the jumps from the nose and shows why the number at the tail is too big; half inches come as whole ones first, then the small mark; the chart lesson ends on
  "Look, a tower!". The Xs on the chart are drawn now (the old sign had no picture in our font).
- **Mystery Lunchbox** (3): "3x is not 34! It is 3 boxes of x.", boxes and loose ones counted apart, and "Loose ones too, or some friends get none!" for 3(x + 2).
- **Level the Towers** (3): "Tall towers give. Short towers get. That is fair!", then the sum, then blocks above the line against holes under it. The two counts above the picture ran into each other
  ("above the line: 6 holes under it: 0"); they stand apart now, and "8 left over" is no longer cut off at the edge.
- **Comic Cutter** (2): every one of the 14 stories has its own three lines that say why that panel must come first ("Nobody takes a bath asleep!").
- **Frosting Factory** (2): "A square with sides of 6 is 6 × 6 = 36. Not 2 × 6!", and for the edge "r only gets to the middle. Across is 3 + 3 = 6."
- **Lemonade Stand** (2): "3 + 2? Nope! You can not add cups to dollars.", then count by the price. In orders with two rows the hand now rings up one row after the other.
- **Laundry Day** (2): partners tell odd from even, not big or small. In Two Twins the hand deals turn by turn. One of the six things to wash (the tall boot) had no picture here: it is a flat shoe now.
- **Zip Line Rescue** (2): "3 + 4 is the long way: down, then over. The rope cuts the corner!" The hand goes in fives and then one by one, so the squares can be seen climbing to the right one.
- **Grow Lab** (4): "Each slot is worth 10 times the slot on its right.", every slide is one × 10, "The dot did not move. The digits did!" The example now opens after the lamp, and the pet the child picked stays.
- **Candy Factory** (4): "The bag wants 8 loose. We have 3. Not enough!" and "So open a box. Same candy, now it is 10 loose ones." Two small faults mended: with three trays the words "10! Tap to pack" were cut off,
  and the win line spoke of a box when it was a case that got opened.
- **Sub Shop** (3): the hand first puts the knife where the sub starts, then slides it, whole inches before the half. "Count the spaces, not the lines." For fourths: "4 steps make 1 whole. Do not stop!"
  A "how long is it" round has no twin in the games, so its lesson makes one from another order.
- **Station Dispatcher and Mile Markers** (2): "The mark at 2:40 is 0 minutes. We did not go yet!", then the train hops one space, to the hour or the hundred, and on. When the round crosses an hour or a hundred, so does the example.
- **Bug Picnic** (3): in the examples the hand really counts, one tap for each bug, before it packs treats. "It has a number? Then it is done. No seconds!" The two blankets got a reason: every bug needs a partner.
- **Smoothie Bar** (2): "Halves and thirds? Different sizes!", then count by 2 and by 3 until both hit 6. For equal pieces: "Still fifths! Pouring does not make a piece smaller."
- **Clinic** (1): one day first, then "Do it 3 times", then "6 + 6 + 6 = 18. That is 3 × 6, not 3 + 6!" After the opening example the child still picks the clinic. New round key `groups`.
- **Art Gallery** (1): the hand paints row by row and counts by rows. In the price rounds the card said "3 squares wide and 5 tall" but the painting had no squares: now it has them, in the right shape (not in the last round).
  New round key `block`.
- **Clean-Up Crew** (1): the hand uses the Look closer box first, then "Half of 8 is 4. 3 is less." Two long sentences on the cover and at the end are shorter.
- **Wand Shop** (2): "1.2 is 1 gold and 2 silver. The point tells you!" Change is now counted by climbing: from 1.20 up to 3.00, small coins first. The hand pays one thing after the other.
- **Mystery Lunchbox: Open the Boxes** opens with the cook's rule now, P E M D A S, as Deesha asked: the four letters, then 3x + 2 done in that order (M before A). The letters stay on the table and the one that is up lights while
  there is help; 🎬 shows the card again from round 2 on. The hand counts the boxes first and the loose ones after. The line under the keys said "slide the green sign", but that sign did not slide. Now it does.

## What else changed
- The nine shells that make their own rounds (candy, zap, deli, picnic, dispatcher, smoothie, clinic, gallery, recycle) have a `demo` now: a sister round with full help, nothing in it counted. When a kind has no twin, another round is used.
- Frosting Factory: in the warm-up a tap has to land on the cookie (or the slices, or the peeled edge). Mile Markers: the train that rolled away counted as "off the stage" in rough play. It was like that before; now it is put away.

## Weak spots, honestly
- The opening example uses a guided round the child meets later (often round 2), because there are only four. The numbers are seen once before. In Clinic and Art Gallery the example of a scale or price round can be one of the last ones.
- Mystery Lunchbox, round 2 (2x + 3): after two misses the lesson borrows round 1 (3x), which has no loose ones, so "A goes last" is not said there. The opening card says it.
- Wand Shop, Count the Change: the lesson climbs up from the price, but the hint still says "take away place by place". Both are right; a child sees two ways.
- Bug Picnic, Big Picnic: the lesson takes about 36 seconds, because the hand taps 12 bugs and then 12 treats.
FEEL: Mystery Lunchbox, Open the Boxes: is the PEMDAS card (4 small pages) right for a game with only × and +, or too much?

## For the lead
- `core.js`, sister rounds: a round can only ask for its own kind by its keys or `kind`, so 2x + 3 can not say "not the one without loose ones". An optional `like(o)` in the cfg would solve it.
- `intro.mjs` taps the warm-up 3 times. Games with more taps (Frosting, Smoothie, Lunchbox with its card) say "did not finish" there. They do finish with more taps.
- `check.py` now and then reports "The AudioContext was not allowed to start". It is the browser, not the game: it comes and goes, also with the untouched files.
