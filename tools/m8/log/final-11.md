# Final, share 11 of 16 (45 games)

**Result:** 45 of 45 clean (check.py on two seeds, a miss and a fix, random taps, and lesson.py). The first run was clean too, except one AudioContext line from the browser. 33 games stayed as they were, and the 12 I mended were played again in full.
Verdicts are in `final/verdict-11.txt`: 37 games, 23 FAB, 12 GOOD, 2 MID. The other 8 of my share are being rebuilt, so they have no verdict (list below).

**Mended (small, in the world files or the game)**
- **Train Trip**: with the Bullet train the ground is dark, and the numbers of the number line were dark too: you could hardly read them. They stand on a light platform now. A train that had to go BACK and stopped one too early
  heard "That is too far". It says the right thing now, and a wagon is "too light", not "not far enough". The sign said only "Next stop!", now it says what to do.
- **Hype Index, Hang the Drop**: the example hung four pairs. A wall of 3 pairs is shown with 3 pairs now, and "snip the laces" is said when the laces are cut.
- **LED Wall, Hang the Lights**: the example hung a second light without a word about it. Now it says where √8 goes and why.
- **Rocket Fuel**: the first line on the sign was "Each tank holds ten cells at most." Now it says what to do: "Tap a tank to pump in fuel."
- **Constellation**: the shooting star was an emoji on a dark square. It is a drawn star with a tail now. In Star Partners the last number of the A line stood in front of the observatory, so the graph moved left. "1st, 2nd, 3rd" are bigger.
- **Marble Mayhem**: two story lines ran over three rows, now two.
- **One Take**: the sign "second 6" lay under the round handle on the axis. It moves out of the way.
- **Penguin Slide**: the help after a miss said "Draw the first 2 too!" under a picture where two were already drawn. Now "Draw 2 first. Then draw 3 more!"
- **Hedgehog Roll**: one patch alone said "5 = 5". The = comes with the second patch.
- **Giant Cake, Tenths to Taste**: one more last round, so the example does not have to show round 1 itself.
- **Merch Table, Airlock (One, None or Every)**: one clearer line each in the example.

The 30 sister games of the ten worlds I changed (they are in other shares) were played with `--quick` and with lesson.py: 30 of 30 clean.
**After the merge:** fourteen times a game of my share had been changed by others or by a merge, and it was played again in full, all clean. Tester 10 and I both gave Hype Index a `like` rule for its examples. Both rules are in now, in one line,
and the ten sister games of Hype Index and Airlock were played once more: clean. In Rocket Fuel tester 13 and I changed neighbouring lines, both are in, and its three sister games are clean too.

**A real bug, found after a merge and mended:** a small change to the Wrap the Cloud example in `hypeindex.js` (share 15, saved while I was testing) read `G.r.ans[1]` in every kind of round, but most kinds have no `ans`. So "Watch one first!" and "Let's do one together"
crashed in Hang the Drop, Rope Off and Call the Price. I saw it on the shared branch without my changes too. It is one small guard now, the idea of tester 15 stays, and all seven Hype Index games are clean.

**For the lead**
- `play.mjs` can show a miss in the box called "win" and check.py still says OK. Look at the sheet of `shrink-ray-the-zero-hen`: the robot drags again after 20 ms, while the lens is still flying home, so every second drag is lost.
  I measured it: with 20 and 80 ms between two drags one is lost, from 150 ms on none is. No child is that fast, so **the game is fine**. But the tool should wait about 150 ms after a drag, and say FIX when the "win" picture is not a win.
  Other games with the same piece dragged twice may have the same wrong picture.
- `save.sh` after a conflict: finish the rebase, then change one more line and run it again, because without a new change it says "nothing new" and does not push. And do not pipe it into `head`: that stops git halfway (my own mistake, nothing was lost).
- `intro.mjs` stops at Egg Farm and Snail (no warm-up toy) and then films nothing after them. That is the tool, as FINAL2.md says.

**Being rebuilt, so played but without a verdict:** egg-farm-fair-shares, snail-race-who-goes-furthest, space-junk-sort-keep-the-rule, story-stage-two-part-story, zip-line-rescue-how-long-a-rope, pizza-party-share-it-all,
shape-muncher-name-the-solids, ride-gate-write-the-rule. All clean. Shape Muncher, Pizza Party, Snail Race and Zip Line were already the new versions in my last run; the other four were the old ones, so their stamps open again when the new ones land.
Ride Gate was changed in another game of its world, the note below still holds.

UNCLEAR: ride-gate-write-the-rule, the number, the sign and "or equal" are all there from the first second. The words come in order, but the sign could wait until the beam is on the number.
UNCLEAR: crystal-cave-same-shards-first, turn the wheel, add wholes, add shards, and crack a whole one from round 2 on. The cart helps, but the + and − keys could wait until both pieces have the same shards.
FEEL: hype-index-hang-the-drop, 24 seconds of watching before the first own turn. Is that too long for a 13 year old? (LED Wall, Hang the Lights: 22 seconds.)

**Still weak:** Rocket Fuel is a MID and stands in no row of LIFT.md (4 games: this one, same-digits-new-places, ten-more-ten-less, ten-tens). Six tiny keys do everything, and the words are the smallest of my share.
The idea: pull the fuel up in each tank with a finger, and the tenth cell spills over into the next tank. I left it, because it is a new pair of hands for four games and not a small mend.
**What I did not do:** I lifted none of my MIDs. I played with the robot, with scripts and by looking at pictures. No real phone, no real child, and I heard no sound.
Saved with the work of the others merged in, 01:39:14.
