# Tallulah, real lessons for the older worlds

Every sum has a reason. Mine are written from the numbers of the round on the screen, never copied from the hint.

- **pizza, ladybug, snip, junk, ramp, vending, wordtrain**: `how` and `lesson` for every kind of round. Taps land on a pizza, a friend or a wing now.
- **vending**: the hand presses the button that jams first, then snips. A machine that already works is its own kind, so its lesson says "maybe nothing is broken".
- **casefile, feelings**: every round has its own `tell` lines in game.js (what this clue shows). The hand reads the clues first and names the suspect or the feeling last, so the answer comes from the text.
- **wordtrain**: "Listen to the word" is gone (nothing is read aloud): look at the picture, say it slowly.
- **storybook**: every game has little `examples` pages of its own (a new game key): an apple goes bonk, Hare loses nine pumpkins, Grandpa has frosting on his ear. The hand plays those, so no page of the
  child's own book is given away. One for each kind of page in the game.
- **stage, choco, movers, bank, oven, vote, drive, pitstop, train** (they build their own rounds): each has a `demo` now, so the lesson is a sister round, or the same round when no other is like it. Nothing in it is
  counted, and the lines come with the step they belong to. New orders for the hand: a two-part story is acted out line by line (it used to take the short way and skip the story), 2:50 to 3:30 goes to 3:00 first,
  425 − 268 goes ones, tens, hundreds with the trades said out loud.
- **stage**: the pointing hand follows the story too. **vote**: a tap raises a bar only on that bar or its pet, not on the whole park. **choco**: every piece is for somebody (Gran, a hungry pirate, a sleepy dragon).
- **pitstop**: its old "Watch first" show is off, "Watch one first!" does that job now.

Small repairs on the way: signs that wrapped in Break a Dollar, "3 over" that sat on the numbers in Skate Ramp, a robot hand in Two-Part Story that pointed the short way, two long sentences cut in half, "wrong bin" is gone.

**Weak or untested, honestly**
- No child has seen any of this. I read every line of the lessons as text, and looked at the pictures of most games, not of all 46.
- Storybook: one `examples` page for each kind of page. A child who needs the lesson on three "tap the sentence" pages sees the same cake three times.
- City Driver round 4 (the car does not start at 0) and the machine or graph that already works have no sister round. The hand then plays the child's own round, so the answer is shown before the child makes it.
- Oven Heat: the lesson says the trades in words only. There is no picture of a ten being traded.
- Chocolate, Pet Vote and Train: "Watch one first!" comes before the beans, the bell and the train picker, not after. The lesson checker only knows `pick` and `play` as opening steps, so I left it as it was.
- FEEL: Piggy Bank, Break a Dollar: is the lesson with two breaks (about 7 lines) too long?

**For the lead**
- `play.mjs` (check.py) says FIX for "The AudioContext was not allowed to start" in Case Board, and sometimes in Storybook. It did that before my changes too (I tried the old version). `lesson.mjs` already leaves that line out.
- `intro.mjs` stops in Story Stage (it has `pick1` but no `play`), and in Quilt Shop it taps 3 times where the game wants 4.
- `lesson.mjs --look` taps faster than the rows of the chocolate bar settle, so its picture shows no lesson there. The lesson itself is fine: with a short wait before each tap it is all there.
