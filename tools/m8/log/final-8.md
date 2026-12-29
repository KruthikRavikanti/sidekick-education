# Final 8 (share 8 of 16, 45 games)

**Clean: 45 of 45** (`final/8.json`), also after merging the other testers' changes. Only one line came up on the first run, "AudioContext" in Lighthouse, and it was only the browser: clean on the next run.

## Mended (all found with the eyes, not by the robot)
- **Crystal Cave**: two stories were too short for the first line, so the sum broke over two lines. They are a little longer now and the sum stays in one piece.
- **Moving Day**: hundreds, tens and ones were tiny inside the dials (1.7 units). Now they stand under the dials, big enough to read. There were two suns in the sky; one is a balloon now.
- **Smoothie Bar**: the name of each pour was white on yellow with a line through it. Now dark on a white tag. The first how-to line showed the wrong page during the warm-up; now each step has its own.
- **Comic Cutter**: bigger captions. **Dragon Daycare: Growth Chart**: the cover says what the tags are.
- **Sub Shop: Past One Whole**: asked for 6/4, the example and the win said 1½. Now they say "6 small steps: 6/4" and "6/4 is 1 whole and 2/4 more".
- **Ballpark: Out of the Park**: three jobs at once in round 1 (round, count zeros, judge Lou), and the opening never said what the two Lou buttons are. Now rounds 1 and 2 are only round and pull. Lou comes in round 3 with his own line. In round 4 he is right for once (18,585), so "No way!" is not always the answer.
- **Robot Reader**: the line said "Tap it again" while the hand went on to the next word. Now it says "Now the next one."
- **Splash Zone: Where It Starts**: the example parked the pool at 11 m and never said why. Three new lines read it from the table (4 notches more, 2 m more, so 0.5 m a notch). Words only, nothing else in that world was touched, because Deesha likes it.

Every world whose file changed was played again, all its games: Crystal Cave, Moving Day, Smoothie Bar, Comic Cutter, Ballpark, Robot Reader, Splash Zone, Sub Shop.

## Still weak
- 12 games are MID, each with one idea to make it FAB: see `final/verdict-8.txt`. The plainest ones are Headline Desk, Hotel Elevator, Laundry Day and Digit Duel.
- UNCLEAR: splash-zone-where-it-starts, a hidden start and a size per notch are two new ideas at once. The lines explain it now, but a child who skips them only sees two rows of numbers.
- MENDED (was unclear): ride-gate-light-the-track, post, ring and light were three things to set in round 1. Now round 1 is only the post, round 2 adds the ring, round 3 the light. The ring key says what it does: "○ 3 stays out".
- MENDED: ride-gate-say-what-it-means had post, ring, light and words all in round 1. Now round 1 is only the post, round 2 adds the words, round 3 the ring, round 4 the light. The plates sleep until the track was touched, and hung words color the numbers they let in brown.
- MENDED (was unclear): snowball-roll-move-the-snow, the key "← 1" moved snow to the left while the red scarf moved to the right. Now each key shows the scarf and the way it slides, the piles have the colors of their part of the bar, and round 1 has no new snow key.
- Sub Shop: the small badge on the knife still says 1½ meters while the bear asks for 6/4.

## For the lead
- `intro.mjs` taps the warm-up toy 3 times. Smoothie Bar and Jelly Tower want 4 taps, so it reports "did not finish" there. Both openings are fine (I looked with 4 taps).
- `final.py --list 16` and `--todo 8 16`, as its own help says, stop with an error: the numbers have to come first (`final.py 16 --list`, `final.py 8 16 --todo`).
- I only play here with a robot's hands and my own eyes on pictures. No real finger on a real phone has tried the changes above.

ASK DEESHA: ballpark-out-of-the-park, is it better now that Lou waits until round 3, or do you miss him at the start?

(Read the 5:45 PM note, "lift your MIDs". My task said to add no new features and then stop, so I left my 12 MIDs as they are. The ideas are in `final/verdict-8.txt` for whoever builds them.)
