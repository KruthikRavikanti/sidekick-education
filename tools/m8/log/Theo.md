# Theo

Setup note: this machine already had a browser and Playwright 1.63, so I linked those instead of running setup.sh's download.
With 1.63, `serviceWorkers: 'block'` makes every sandboxed page log an error (the examples "fail" too). I dropped that option in my local copy only.

## Stream Stats (streamstats.js): 4 games
- What Leads? (6.EE.C.9-1): drag name plates onto a dial and a screen, then the rig runs or does nothing.
- Drone Show (6.EE.C.9-3): drones hang over the table's columns; a laser through them is the line. One round goes graph to rule.
- Growth Race (8.F.A.2-1): order cards (rule, table, graph, words) by growth, then a bar race made of hour blocks.
- Head Start (8.F.A.2-2): slide two channels to hour 0, then rewind the tape.
Weak: What Leads is quick (two drags), so its later rounds lean on the words independent and dependent. In Growth Race a card does not make room
while it is being dragged, only when it lands. Small graph cards are tight on a phone. Not tested with real children or a screen reader.

## Box Studio (boxstudio.js): 4 games
- Fold It Shut (6.G.A.4-1): drag pieces onto the edges of a net, then it folds in real 3D. Cube, long box, square pyramid, triangular prism. Any net that closes wins, not only the one in the solution.
- Half-Size Cubes (6.G.A.2-1): choose a cube size and stack rows in a glass box drawn to scale; whole cubes leave a labeled strip or poke out.
- Foam Fill (6.G.A.2-2): set a pump in quarter cubic units; too much foam erupts.
- Layer Printer (7.G.B.6-2): stand the prism on its base, print 1 cm layers inside its glass outline. A yellow scanner shows what each layer would look like.
Weak: Foam Fill asks for a number on a gauge, so a child can also find it by trying again and again. Fold It Shut has no drawing from nothing: the child
finishes nets. In Half-Size Cubes the three edge grips are hard to tell apart for a finger, the + keys are easier. Layer Printer shows sq cm and cubic cm as words, not as cm with a small 2 or 3.

## Podcast Poll (podpoll.js): 4 games
- Worth Asking? (6.SP.A.1-1): roll the two halves of a question, or load two tapes out of four; then ten callers answer and the answers spread or make one bored stack.
- Call It First (6.SP.A.1-2): drop ten callers on the answers you expect, then the real answers rain down next to yours. Any guess with at least 3 different answers wins.
- One Chair Each (6.SP.B.5-1): chairs for a list, a dot plot, a table and a sentence. An answer of 0 needs a chair too.
- 150 What? (6.SP.B.5-2): cards for what, unit and how; a picture shows what listeners imagine (a sunflower 150 miles tall).
- Secret: the red telephone on the desk is always Gary.
Weak: in Worth Asking the build rounds can be won by rolling to the only group question. 150 What? chooses from two cards per blank, so it is
the closest of my games to a quiz. Some tape texts are small on a phone. "Answers vary" uses invented poll results.

## Track Meet (trackmeet.js): 5 games
- Dot Plot Photo (6.SP.B.4-1): slide each runner to a mark on an evenly spaced line; a number nobody has keeps its empty mark.
- Equal Hurdles (6.SP.B.4-2): drag hurdles until the bins are equal, then runners drop in. Other rounds: raise the bars, with values right on an edge.
- Box of Runners (6.SP.B.4-3): plant flags on runners in order; a box plot to scale draws itself. Also 6 and 9 runners, where flags go between two runners.
- Camera Crew (6.SP.A.2-1): spotlight on the center, frame over the spread, match the shape.
- Spot the Loner (6.SP.A.2-2): pace car, tumbleweed and helicopter for cluster, empty stretch and outlier. The usual word for an empty stretch is on the banned list, so the game never says it.
Weak: Camera Crew takes a center within a small range of the median, which a teacher may want to know. The shape words are ours (tail right, not skewed right).
In Equal Hurdles six small keys in the last round are tight on a phone; dragging is easier. Quartiles leave the median out of both halves (the common US way).

## All four worlds: lessons ("Let's do one together") for every kind of round, and the solids in Box Studio can be spun with a finger.

## Bonus world: Marble Mayhem (marblemayhem.js), 3 games
A marble run on a garage wall that does algebra. Hang gates (× 9, + 5) over the rails and let go: every gate changes the number on the marble,
and it can only drop into the hole of its own number. Wrong track: Biscuit the cat bats it off the wall.
- Every Marble Home (6.EE.C.9-2, second game): one track for all the marbles, so the track is the equation. The slip brings home only the first one.
- Roll It Back (7.EE.B.4-1, second game): undo gates on the way back, then the marble runs forward again as proof.
- Same Holes, New Track (6.EE.A.3-1, second game): 3(x + 2) and 3x + 6 land every marble in the same holes.
Weak: Roll It Back hands the child the right undo gates among 3 or 4, so the order is the real question, not finding the inverse. A marble that
comes out as 7.5 is shown to one decimal only. The physics is a timed roll, not a real simulation.

## All five worlds: `how` lines for "Watch one first!", and a small reason in most questions (a pizza box, a pet taxi, fans waiting for fries).

## Stage Rig (trussrig.js): 2 games
- Swing It Shut (7.G.A.2-1): two bars swing from a base like a compass; the truss locks only where the tips touch. Bars that cannot meet fall with a clang until one is traded. One round is built from two angles. Cases: too short, too long, and exactly flat (3 + 4 = 7).
- One, Many or None (7.G.A.2-2): hang up every different truss that fits an order, then say that is all. The same truss again is refused as "only flipped over".
Weak: the last round of One, Many or None never asks for "none", because moving a bar and stopping would win by luck; "none" is in round 3 only.
"Many" is accepted after 2 different trusses. Three angles that do not add to 180 are not covered. The tips click together when they are close,
so a child does not have to be exact.

## Fixed in all my worlds: the opening line. With a one-sentence `intro` the sign skipped the first how-to sentence after the warm-up (and was empty when there was only one). `intro` needs two sentences.
## Theo is done. 22 games in 6 worlds. Nothing half finished is left on the branch.
