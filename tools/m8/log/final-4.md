# Final test, share 4 of 16 (tester 4)

**45 of 45 clean** (`final.py 4 16`: two robot seeds, a miss and a fix, random taps, the lesson), and 45 of 45 again after I merged the work of the other testers. The first run already had no FIX. What I mended came from looking at the pictures and the openings.
Every world I touched was played whole before the merge, 22 games: `check.py --quick` and `lesson.py`, all OK. After the merge I played my own share and both Gelato games.

**My mistake:** my first save (0cba2dd) had conflict lines in `gelato.js`, so both Gelato games did not start on this branch for about a minute. The next save fixed it. If you took the branch in between, take it again.

## Mended (small things, in the world files)
- **deepdive** (Mirror Floors): round 1 is one flip, but the opening example showed two flips, so the pod ended where it began and nobody saw it cross the water. An example now has the same number of flips.
- **gelato** (Cones, Perfect Scoops): an example or lesson could show another job (count cones, while the child has to pour). Now it is always the same job, and half a ball is not mixed with a whole ball.
- **machine** (Crack the Rule): a rule that only adds was said as "× 1 + 4". Now it says "+ 4". Build the Rule keeps both dials as they were.
- **carpetloom** (all four): a few stars of the sky stood next to the numbers on the loom, and two of them read like a minus sign. No stars there now.
- **balloon** (all four): the balloon covered "cliff top: 0", and "start" ran into the dashed line. Both words have their own place now.
- **scoutreport** (The Fair Share): mean and mode came at once and nothing said the order. The card now says "Level the beam for the mean. Then flag the most common score."

## The 5:00 PM note (things to drag that look like buttons)
I tapped the pieces in 11 games of my share that are dragged in round 1. A tap only picks a piece up, and the places light up. In Croc Canal, Monster Band and Tug of War a tap places it, but there is only one place it can go. Nothing changed.
The pieces that look most like buttons are the words in Growth Check: Caption This, and the bands in Shape Club: All the Bands. Not tapped: pieces that only come in later rounds.

## Verdicts
In `tools/m8/final/verdict-4.txt`: 21 FAB, 18 GOOD, 6 MID. I named the MIDs and did not rebuild them, because my own instructions say no new features. Each line says what would lift it.

## Still weak
- UNCLEAR: scout-report-the-fair-share, mean and mode are still two new ideas in round 1, with "pulls left" and "pulls right" on top. The order is said now, but the flag is there from the start. Better: show the flag when the beam is level. (Mended: that is how it works now, and round 1 has no flag. The pull numbers come only after a miss.)
- Stair Castle: Build Your Own has the longest opening of my share, about 24 seconds, and the hand does the same thing four times. FEEL: is that too long to watch?
- When a round has no sister of the same kind (Mirror Floors with 0 or three flips, the stretched cone), the lesson now plays the child's own round and so shows its answer. The other choice was an example of a different job.

## For the lead
- `intro.mjs` stops with an error on games that have no `play` step (Bug Picnic, Shape Workshop). The games are fine: I looked at those two openings with a changed copy that I did not save.
- What the test cannot say: this was a robot on a phone-sized screen, and me with the pictures. No child has played these 45 today.
