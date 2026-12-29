# Lifter 16: row 16 (snail, stage, gallery)

## Snail Trail and Snail Race (snail), 3 games
- **What the hand does now.** The snail has a neck of chewing gum. The child pulls its nose along the path, the neck gets longer and longer, and when the finger lets go the shell rolls after it: boing! (The shell is a donut, because its own is in the wash.)
- **Path rounds (Find the Leaf, Fraction Cards).** Ten stones are the tenths. A magnifying glass shows the stone the snail is on as ten pebbles, the hundredths, and the nose can be pulled in there, too. Pull over the tenth pebble and the glass moves on to the next stone.
- **Race rounds (Who Goes Furthest).** Nobody picks a winner from four cards any more. The child pulls every nose as far as its number says, and the longest nose gets the prize (in the last rounds the shortest one gets a bed). Then they race.
- **The slip is a scene.** 0.03 for 0.3: the snail licks a rock with its tongue out and the leaf pops up far away. 0.25 pulled further than 0.5: the necks snap to their real numbers and the shells roll there, so the short number wins.
- **What grows.** A caterpillar shares every leaf, gets longer, and is a butterfly after the last one. In a race the bugs at the fence become more.
- `game.js`: numbers and traps are as they were. Premise, hint and outro say stones and pebbles now. `KIT.md` still describes the old hop and step keys: a line for the lead.
- Keyboard: arrow keys on a nose.
- Weak: on a small phone the small snail on the path is about 35 px, so a thumb covers it while it pulls (the big one in the glass shows the same thing). In a race only the order counts, not how exact each nose is; the race itself shows the exact places.
- ASK DEESHA: snail-trail-find-the-leaf, is the snail in its underpants (before you pick a shell) funny to you?

## Story Stage (stage), 4 games
- **What the hand does now.** The puppets hang on strings and dangle. "3 come in": pull at the curtain and puppets come out hand in hand, one more for every bit of pulling (up to seven in one pull). "2 go away": carry a puppet down to the seats, where it sits down with popcorn and watches. Newcomers wear yellow, so both parts stay visible in the whole, and everybody stands in rows of five.
- **How Many More is a dance now.** Lead every rabbit to a frog. Who has nobody left gets a broom to dance with. The brooms are the answer.
- **The slip is a scene.** At the end a hat falls for everybody who belongs in the last scene: too many puppets and some shake their heads without a hat, too few and hats land on the floor. Then the story plays itself, puppet by puppet. In the dance everybody pairs up, and the brooms nobody needed fall over.
- **The win.** Hats on, a kick line, roses from the seats, a mirror ball in the dance.
- `game.js`: numbers and traps are as they were, new premise and outro in How Many More.
- Tested with odd stories too: 0 on stage, 20 on stage, own `lines`, own puppets.
- Weak: in the last round up to 9 come in and 3 go down, that is two pulls and three carries, a bit longer than tapping. The text is still needed to know the numbers; the arrows only show in or out.
- FEEL: story-stage-two-part-story, is pulling a whole chain of puppets out of the curtain fun, or would you rather have them one by one?

For the lead: `X.go` hides the main button in a lesson (it is asleep there), so the hand pressed at the corner of the stage. In my worlds a small `press` helper shows it. It would be nice in `core.js` for the other worlds with `X.go`.
