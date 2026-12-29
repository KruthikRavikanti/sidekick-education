# Final test, share 13 of 16 (44 games)

**Clean: 43 of 44** (`final/13.json`, after merging everybody's changes). The open one is Gift Wrap, The Faces You Cannot See: the check finds no drawn picture for the elf 🧝, though `look.js` draws the elf itself. Lifter 11 has that world, so I left it alone.
I looked at the pictures and the opening of all 44. Verdicts: `final/verdict-13.txt`. My first run was on the branch before the lifts of Lemonade, Dispatcher and Order Up came in; the new ones are played too.

## Mended
- **Mural Wall, Square Corners:** the opening example used the child's own first round, so it showed the answer. Now it is a frame with sides 3 and 4.
- **Storybook (all books with your own cast):** Pip was a red bird on the button and on the last page, and a blue bird with a cap in the picture. The same face everywhere now. In Pond Day a hint said "the hero", a word a 5 year old does not know.
- **Airlock, Two Keys** and **Cardboard Spy, Hide and Dash:** three sentences of the opening came at once in tiny type, and "press Go" came before the last box was down. One after the other now.
- **Claw Machine, More, Fewer, Same:** the line said "Tap the pile to add one" in rounds where one has to go away, and the example took away when the child had to add.
- **Podcast Poll, Call It First:** the example asked the very question of round 2 (days in a week) and spoiled the joke.
- **Small things:** "straight 180°" no longer touches the gold angle in Laser Harp, "1 cm : 5 m" stays on one line in Projection Map, Rocket Fuel says what to do first and why the pumps are locked second.

I mended eight world files, so I played their other games once too (`check.py --quick`, one seed): all clean.

## For lifter 11 (Gift Wrap)
Rounds 3, 4 and 5 of The Faces You Cannot See show a closed box, but the line says "The box is opened out flat."

## For tester 12 (Frog Hops)
I had a lift of `frog-hops-meet-on-a-pad` finished before I saw that the frog world is yours, so I took it out again. Yours counts. If something in it helps you, it is in `log/final-13-frog-meet.patch` (it applied to the old `frog.js`, passed the full check, and touches only `meet` rounds):
40 pads, ten in a row; the child taps each friend to make it hop; each friend colors its pads; the first pad with both colors is where they meet; from round 4 on a picnic is put on that pad first and the hops test it (the duck jumps right over it, or the ants get it).
