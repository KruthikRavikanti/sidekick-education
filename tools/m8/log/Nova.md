# Nova

Setup note: the test browser was already on this machine, so I linked it by hand instead of running setup.sh. Nothing in the repo changed for that.

## Rivals (rivals.js, grade 7)
- rivals-mixed-or-clear (7.SP.B.3-1): pull two hills of players as wide as their spread, see who lands on the other side, call it a little or a lot.
- rivals-spread-jumps (7.SP.B.3-2): set a robot's stride to one MAD, jump from mean to mean, count jumps and half jumps.
- rivals-two-trophies (7.SP.B.4-1): slide a flag to the middle player of each team, then drag two trophies (higher, steadier) to a team or a tie.
- rivals-rematch (7.SP.B.4-2): play the same match again and again; if the winner keeps swapping, the crown goes on Too close.
- Weak or untested: "Mixed or Clear" ends on a call between two buttons, after the building. Spread jumps shows hills with one MAD as their width, which is a simple picture and not an exact bell curve.
  Rematch uses made-up days with a fixed pattern of winners, so the lesson is always clear. Not tried with real children.

## Taste Test (tastetest.js, grade 7)
- taste-test-a-fair-table (7.SP.A.1-1): invite tasters from rooms of different sizes until the small table's bar matches the bar of the whole school.
- taste-test-stir-first (7.SP.A.1-2): spend a few minutes on mixing or on a giant ladle; a pot, a drum of names and a lunch line. The sample is really read from the pieces on the picture.
- taste-test-soup-for-everyone (7.SP.A.2-1): fill a big vat to the same share as a small sample glass. Too few bowls: a sad line. Too many: soup down the sides.
- taste-test-no-two-spoons (7.SP.A.2-2): take 5 samples, then stretch a net that catches the next 3. Tiny samples and huge samples from the same pot are rounds 3 and 4.
- Weak or untested: A Fair Table is about shares by room, not about random picking (that is the next game). In Stir First "3 stirs" is a fixed rule, and the third stir always looks well mixed.
  The samples in No Two Spoons are fixed lists, not live random numbers, so a round is always fair.

## Capsule Machine (capsules.js, grade 7)
A machine with a face; the child is its mechanic. No coins, no winning prizes: toys only show up as stickers on the shelf.
- capsule-machine-never-to-always (7.SP.C.5-1): set a glass tube to the chance of gold, or load the dome to match the sign. Above 1 the cork pops off.
- capsule-machine-unlikely-is-not-never (7.SP.C.5-2): hang impossible, unlikely, even chance, likely or certain on machines. "Impossible" on 1 of 10 drops a gold capsule at once.
- capsule-machine-fair-slices (7.SP.C.7-1): cut a wheel into equal slices for a dome, a die or a lopsided wheel, then paint the gold ones. Any equal fraction is accepted.
- capsule-machine-mystery-twin (7.SP.C.7-2): a painted dome and 100 results; load a twin with the same shares, then race them.
- Weak or untested: the word game is matching, so it leans on the miss animation for the learning. "Unlikely" is up to 0.25 and "likely" from 0.75; nothing in between is used.

## Free Throw Lab (freethrow.js, grade 7)
Robots that shoot at sunset on a street court.
- free-throw-lab-the-line-settles (7.SP.C.6-1): run 10 or 50 shots at a time, watch the share of makes jump and go flat, then lay a blue bar on it. One round tosses cups.
- free-throw-lab-no-shot-is-due (7.SP.C.6-2): fill crates (a tenth each) to predict makes, and set the chance of the next shot after a streak. The wheel never changes; the ball says it has no memory.
- free-throw-lab-fine-or-fishy (7.SP.C.7-3): test a good die or robot, see its normal wobble, then sort four others into fine or fishy.
- free-throw-lab-build-the-experiment (7.SP.C.8-3): paint the wheel, set the spins in one trial and the number of trials. With 3 trials the answers jump about.
- Weak or untested: the shots come from fixed lists that end on exact numbers, so the same round always looks the same. Build the Experiment is the most abstract of the four and has six small keys.
  "Fine" means no further from the expected number than the six test results. That is a simple rule, not a statistics test.

## Changed after the first save
- The trays in Rivals (Two Trophies) and Capsule Machine (word tags) now keep every piece in its own place, so nothing slides away under a finger.
- Every kind of round in my four worlds now has its own `lesson` lines, made from the round's numbers. lesson.py says OK for all 20 games.
- Small secrets: poke a capsule machine, a robot or the soup pot and it talks back; tap the crowd in Rivals and it does the wave. None of it touches the answer.

## Bonus games
- rivals-rope-and-fold (6.SP.B.5-3): every player holds a rope to a pole that stands straight only at the mean; share all the rope for the MAD. Or swipe a mixed line into order and box the middle half for the IQR.
  The older game for this skill only covers the median. Weak: two ideas in one game, so each gets only two or three rounds.
- capsule-machine-curtain-call (7.SP.C.6-1): a hidden machine is turned ten times at a time; match its results with one of three machines. The first ten turns point at a different one on purpose.
- taste-test-count-without-counting (7.SP.A.2-1): mark 20 beans, take a scoop, stretch the pot bar until blue has the same share. A step up from Soup for Everyone.
- free-throw-lab-who-made-it-up (7.SP.C.6-2): 24 coin flips a robot; find the longest streaks and stamp the made-up list. Weak: with two sheets a guess on the stamp is one in two, so the streaks must be marked as well.

## Bonus world, done: Paper Plane Lab (planelab.js), 2 games
Nova | planelab | Paper Plane Lab | A world cut out of paper on a green cutting mat. Throw paper planes with a flick and WATCH them glide: every landing sticks in the floor, so the floor becomes the dot plot. Which plane can you trust to hit a window? And where do you lay the mat when one throw caught a gust? | 7.SP.B.4-1 6.SP.B.5-4
- paper-plane-lab-air-mail (7.SP.B.4-1): flick three planes, every landing sticks in its lane, give the letter to the plane with the right middle and a small spread. Then five letters really fly, also when the choice was a poor one.
- paper-plane-lab-one-wild-throw (6.SP.B.5-4): five throws, one caught by a gust. Slide a landing mat to where the next five come down and watch. A mat on the mean gets almost nothing.
- Weak: the landings are fixed lists, so throwing harder or softer changes nothing. The pick in Air Mail is one of three, so 4 tests of each plane are needed too. In One Wild Throw the crowd is easy to see; the words mean and median come on the flags and in the win line.
- Every kind of round in all my worlds now has `how` lines (watch one first), `lesson` lines and a small reason in its question.
- Taps now have to land on the real thing (the plane, the robot, the wheel, the trial boxes, the dome). Flicks and swipes still work on the whole lane.
