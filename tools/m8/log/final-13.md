# Final test, share 13 of 16 (44 games)

**Clean: 44 of 44** (`final/13.json`, after merging everybody's changes up to Final 11). 29 FAB, 13 GOOD, 2 MID. Gift Wrap was the only line on my first run, and its lift by lifter 11 cured it.
I looked at the pictures and the opening of all 44. Verdicts: `final/verdict-13.txt`. My first run was before the lifts of Lemonade, Dispatcher, Order Up, Snail, Gift Wrap, Egg Farm and Treasure Scale came in. I played and looked at the new ones too, and gave them a new verdict.
(My first save is titled "44 games clean, small mends in ten worlds, Frog Hops lifted". That is not right any more: the worlds were eight then, and the frog belongs to tester 12. This log counts.)

## Mended
- **Mural Wall, Square Corners:** the opening example used the child's own first round, so it showed the answer. Now it is a frame with sides 3 and 4.
- **Storybook (all books with your own cast):** Pip was a red bird on the button and on the last page, and a blue bird with a cap in the picture. The same face everywhere now. In Pond Day a hint said "the hero", a word a 5 year old does not know.
- **Airlock, Two Keys** and **Cardboard Spy, Hide and Dash:** three sentences of the opening came at once in tiny type, and "press Go" came before the last box was down. One after the other now.
- **Claw Machine, More, Fewer, Same:** the line said "Tap the pile to add one" in rounds where one has to go away, and the example took away when the child had to add.
- **Podcast Poll, Call It First:** the example asked the very question of round 2 (days in a week) and spoiled the joke.
- **Small things:** "straight 180°" no longer touches the gold angle in Laser Harp, "1 cm : 5 m" stays on one line in Projection Map, Rocket Fuel says what to do first and why the pumps are locked second.

- **Mile Markers** (after its lift): while the train ran, the board said "at mile 401.66". Now it counts whole miles.
- **Podcast Poll:** tester 16 and I both wrote a rule for the example, and mine switched the other one off. They are one rule now.

I mended ten world files, so I played their other games once too (`check.py --quick`, one seed): all clean. Airlock, Claw Machine, Constellation, Podcast Poll and Dispatcher were played again after the merge.

## Lifted
- **Constellation, The Star Lens** (was MID, now GOOD): the child pulls any tower up with a finger, it grows by whole copies, and all the others follow the same rule. The keys are still there. Honest: it is still the same move five times, so not FAB. In the example the hand still presses the key.

## For tester 12 (Frog Hops)
I had a lift of `frog-hops-meet-on-a-pad` finished before I saw that the frog world is yours, so I took it out again. Yours counts. If something in it helps you, it is in `log/final-13-frog-meet.patch` (it applied to the old `frog.js`, passed the full check, and touches only `meet` rounds):
40 pads, ten in a row; the child taps each friend to make it hop; each friend colors its pads; the first pad with both colors is where they meet; from round 4 on a picnic is put on that pad first and the hops test it (the duck jumps right over it, or the ants get it).

## For the lead
- **One of my MIDs had nobody when I looked.** `rocket` (Rocket Fuel, 4 games) is in no row of LIFT.md. Six tiny keys, the smallest type of my share. Idea: the child carries a tank of ten in, and a full tank rolls over into the next one.
  My other MID, Frog Hops, is with tester 12. All the rest are lifted.
- **The example can be the child's own round.** I compared the first picture of the example with round 1 in all 44: only Mural Wall and the old Mile Markers were the same. The other shares are not tested for this.
- Snail Trail: with a longer sentence ("Mmm, I smell dinner at 42/100") the fraction goes to a second line and touches the edge of the card.
- No real finger on a real phone has tried any of this. The pulling in Constellation was tried with a mouse in the test browser.

(Played to the end and saved. Done.)
