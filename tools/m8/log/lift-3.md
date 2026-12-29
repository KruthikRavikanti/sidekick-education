# Lifter 3: row 3 (Candy Factory, Moving Day, Sticker Shop)

## Candy Factory (candy.js, new from zero, 4 games)
- Hands: sweep loose candies into an open box with eyes; the tenth one makes the lid snap shut ("Gulp! 10!") and the box hops onto the pile. For taking away:
  carry boxes into a monster's bag, and carry a box over the tray to turn it upside down: ten candies tumble out. A case tips out ten boxes.
- Second step, only when the first is done: a label rolls out, two or three number drums to roll with a finger. The reason for the number: Pockets the raccoon takes
  what is NOT on the label. 32 for 42 and he walks off with exactly one box of ten. Too many on the label, and he gets the blame ("It was not me!").
- Every round he has a new disguise, every order is a wagon of the candy train, and in the end he works there.
- Round keys and all game keys work as before (flavors, maker, customers, rides). New: picks. Sums over 99 (ten boxes swept into a case) work too. No game uses them yet; I played a test game with them.
- Weak: the label is still two drums. They come last, they are big, and a finger rolls them, but it is a dial.
- FEEL: candy-factory-seal-a-box, is one sweep of ten candies nice, or should they go in faster?
- Checked: check.py twice on all four games, lesson.py, the opening examples (12 to 15 s), and real finger sweeps and drags by hand script.

**FOR THE LEAD, a small thing in kit.js:** `Stage.main` keeps `mainAt` after `X.go(null)`. When a world later calls `X.go` with the very same place in the same round, the button gets no
style and sits at the top left corner. One line mends it for everybody: `this.mainAt = null;` where the button is put back. Until then my worlds step 0.01 to the side (movers.js, stickers.js).
Every world that takes the button away and brings it back (undo to zero, a second try) may show this.

## Moving Day (movers.js, new from zero, 3 games)
- Hands: sweep ten toys (they have faces) into a box with ten seats, pull the tape across, and it is one more box. The tape stops at the first empty seats: "room for 4 more".
- The number is made with two cards: a big one for the boxes (40), a little one for the loose toys (4), laid ON the zero: 44. The slips of both skills can be made by hand:
  14 on the zero of 30 reads 314, and a 3 next to 10 reads 103. The cook makes one pancake for every toy on the sign, so then it storms pancakes.
- Same Toys, Fewer Boxes: Sam's truck broke down, carry everything over. The box that has no room is dropped on the bench and bursts into ten toys. Forget it, and ten toys shout "Wait for us!".
- Every truck fills one cabin of a giant tree house, from morning to night.
- Small changes in the games: Teen Numbers has the traps 103, 106 ... now (it was 31, 61 ...), because that is what the skill map says children write.
- Verdicts from me: moving-day-pack-ten FAB, moving-day-teen-numbers FAB, moving-day-same-toys-fewer-boxes FAB (it needs little thinking once you know the trick, but that trick is the skill).
- ASK DEESHA: moving-day-pack-ten, is the pancake storm funny enough, or should it be even bigger?

## Sticker Shop (stickers.js, new from zero, 2 games)
- Hands: take hold of the end of a roll and pull out strips of ten, single stickers or sheets of a hundred, as many as needed in one pull; push them back in when it was too much.
  Ten singles snap into a golden strip when the finger lets go, ten strips into a sheet.
- The reason: the cows lost their spots and all want the same number of stickers. While there is help, the cows fill up one after the other as the child pulls, so 4 x 2 strips can be SEEN.
- A miss: a cow with a bald patch shivers ("Brrr!"); 80 + 3 leaves three of four cows without singles; too many, and the pig wears the rest.
- Every round another cow goes into the album, with her number and a silly name (Moozart, Moona Lisa, Disco Moo). The stickers change every round.
- Not peeled off the sheets, as the plan said: then everything would come off and nobody would have to think. Pulling out the right amount IS the multiplication.
- Weak: on a small phone the stickers in rounds over 100 are tiny (about 5 pixels each), but the strips and sheets are clear.
- Verdicts from me: both FAB. ASK DEESHA: sticker-shop-pack-the-box, do the names of the cows make you smile, or are they too much?

## Done
- Row 3 is finished: 9 games in 3 worlds. All nine played again at the end with today's core.js: 9 of 9 clean, lessons clean.
- Also played with test games (not saved): sums over 99 in the candy shop, own flavors and customers, the older 31 kind of trap in Moving Day, 6 cows, and 2 cows with 399 stickers each.
- For the lead: KIT.md still describes the old hands of `candy`, `movers` and `stickers`. The opening comment of each file is right. The round keys did not change.
