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
