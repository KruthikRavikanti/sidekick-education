# Vera

Setup note: I used the Playwright already on the machine (1.63) instead of setup.sh. It needed one try/catch around `navigator.serviceWorker` in my own copy in /tmp. Nothing in the repo changed for that.

## Level Editor (leveleditor.js), grade 6, 4 games
- write-the-code (6.EE.A.2-1): snap code blocks, the platform goes where the code says, three gems test it at three values.
- name-the-parts (6.EE.A.2-2): hang name tags on parts, chop code into terms. Boxes and coins below show what each part means.
- mystery-number (6.EE.B.6-1): stories. The tray has a picture block that cannot run, for the "t means tickets" slip.
- any-number-fits (6.EE.B.6-2): load every number a letter can hold, then stairs for x + y = 6 with 3 + 3 as the middle stair.
Weak: the runner jumps from place to place instead of walking. Name the Parts is matching by drag, so it is the least surprising of the four. Accepts any equal expression (y + 5 or 5 + y), but "n 4" for 4n does not run. Not tested with real children or a screen reader.

## Glitch Hunt (glitchhunt.js), grade 6, 4 games
- twins-or-fake (6.EE.A.4-1): slide x, snap frames as proof. Fakes match at the opening x by luck; x² and 2x even match twice.
- prove-it (6.EE.A.4-2): turn one expression into the other with Swap, Deal out, Join, Pull out. No numbers are tested. Two rounds are real fakes.
- lock-the-signal (6.EE.B.5-1): tune x and a scrambled picture gets sharp when both sides match. An inequality lights a whole wall.
- plug-it-in (6.EE.B.5-2): drop the number into every x, fuse in the right order, then decide.
Weak: Twins/Fake and Yes/No are two-way switches; the proof that has to come first is what stops guessing. In lock-the-signal rounds 1 and 2 a child can win by watching the picture; from round 3 it is dark until Lock it. In prove-it a tapped tool goes to the first place it fits; dragging picks the place, but no line shows where it will land. "Pull out" always takes the whole number in front of the letter, so 6x + 9 is not possible here.

## Airlock (airlock.js), grades 6 to 8, 5 games
- one-x-alone (6.EE.B.7-2): pick a move and slide its number, both glass chambers change live. Share by 4 lines up one canister with 9 air in every row. x/5 is a canister that fills up piece by piece.
- two-keys (7.EE.B.4-2): write the equation from the story, then undo it. Each move steps the equation and the plain arithmetic together; both keys have to turn.
- one-none-or-every (8.EE.C.7-1): two pressure columns while x slides, vent x from both sides, then say one, every or no x. Includes a round where the one answer is 0.
- unpack-the-pods (8.EE.C.7-3): hand the number to every part, join like parts by hand, then play cards on both sides. A skipped part gives an x that breaks the first line.
- clear-the-fractions (8.EE.C.7-4): hand a booster to every term on both sides, then cards. Fractions and decimals.
Weak: x slides over whole numbers 0 to 6 only, so "every x" is shown by six cases plus 3 = 3. The three-way switch in one-none-or-every can be guessed for the "one" rounds if x is already on the answer. The cards already hold the right numbers, so the child picks a move but does not type one. Very long lines (4 terms) fit, 5 would not.

After Airlock I gave each game of my first two worlds its own sky or room light, on the cover too (a variable the shell sets before the scenery is painted). Other builders can copy that trick.
