# Final test, share 7 of 16

45 of 45 games clean (check.py on two seeds, the miss and the fix, random taps, and lesson.py). I looked at the pictures and the opening example of all 45. One line for each game: `tools/m8/final/verdict-7.txt` (17 FAB, 21 GOOD, 7 MID).

## Mended
- **Mountain Road, Fence the Farm, Bus Stop: the opening step came back.** After two misses in round 1 and "Let's do one together", the child had to pick a car and rev it all over again before the round came back. The same happened to a quick
  child who had already picked when "Watch one first!" opened. Now a step that is done stays done, and "Your turn!" is the round itself. The robot walks through it without a word, so it stayed hidden. The sign above the picture also kept the
  first step and now says what to do. (`comeBack` in hills.js, fence.js, bus.js)
- **Jelly Tower gave its answer away.** After the opening example the sum "7 × 3 = 21" stood under the picture before the child did anything. Now it comes only after a real try. (jelly.js)
- **Track Meet, Camera Crew:** in round 2, the round the example plays, the spotlight started exactly on the center, so nobody had to look for it. One last round was close enough too. Only the ends of those two number lines changed.
- **Headline Desk:** a pinned fact had its pin inside the words, and long facts did not fit well. The pin sits on the corner now.
- **Laundry Day:** EVEN and ODD did not show which one was pressed. The pressed one lights up.
- **Shoe Shrinker:** the "I want to brag" question ran over three lines. Two now.
- **Stair Castle, Keep Climbing:** the sign said "Tap an empty place" while the first place was already open. It says "Put a brick on top" first now.
- Bus Stop's bells, Comic Cutter's bigger words and Smoothie Bar's sign were mended by testers 6 and 8 in the same hour. I kept theirs and dropped mine.

The other 18 games of the worlds I changed were played too (quick check and lesson). All 18 are OK.

## For the lead
- **Snail (Snail Race, Snail Trail) and Aquarium have the same "opening step comes back" problem.** I saw it in four games: snail-race-who-goes-furthest, snail-trail-find-the-leaf, aquarium-build-the-tank, aquarium-count-the-water. They are not in my share,
  so I did not touch them. The way out is in hills.js: `gate0`, `opened`, `again`, and `comeBack`.
- In these five worlds (bus, fence, hills, snail, tank) the opening example starts 1.5 seconds after Play, while the child is still picking. Everywhere else it waits for the warm-up. `gated` and `started()` would do that, but lesson.mjs only knows `pick` and
  `play` as opening steps (Tallulah wrote that too), so it would call them broken. Two small changes together, so I left it.
- look.js: `X.help` is on after the opening example, not only after a miss. A world that writes the answer when `X.help` is true shows it before the first try, as Jelly Tower did. `X.sk.round.attempts > 0` tells the two apart. My 45 are fine now; I did not look for it in other shares.
- look.js: in worlds with `K.watch` the sign stays on "Watch the trick!" after the last picture, because the tapped key redraws itself before the sign looks at it. A child hardly sees it, the example comes right after.
- Robot Chef: a tap sends a tile to the next free place by itself, the thing Deesha felt in Cuckoo Village. Your file, so I left it. In the other six drag games I tapped, a tap only picks the thing up.

UNCLEAR: downhill-the-lift-and-the-pole, a child has to place a flag and raise a pole at the same time, with six small keys. The words go in order (flag, then pole), but the pole is there from the start. Show it when the flag is planted. (Mended: rounds 1 and 2 have only the pole, later the pole comes out after the flag.)
UNCLEAR: track-meet-camera-crew, center, spread and shape all come in round 1. A child may do one and press the button. One new thing per round would be kinder. (Mended: one, then two, then all three, never two new ones together.)
MENDED (was a question for Deesha): turtle-trek-hop-the-clock, hopping AND setting the clock were two jobs. Now round 1 is only hopping and the clock runs along, 3:45, 4:00, 4:15. From round 2 on the clock sleeps until the hops are made.
ASK DEESHA: jelly-tower-any-base, pouring feels great in round 1 and then it is gone. Do you miss it?

## Still weak
- The seven MIDs: Block Zoo, Clock Tower, Downhill, Fence the Farm, Headline Desk, Jelly Tower, Track Meet. What would lift each one is in the verdict file.
- I tested with a robot and with pictures, at phone size. No child and no real finger was part of it.

## After the 5:45 PM note
- Snail and Aquarium and the early help are mended by the lead now, thank you. I played the games of my share that changed again, and six more with the new core.js: all clean.
- **I did not lift my seven MIDs, they are open for somebody else.** My own task said mend, no new features, and stop. The idea for each one is in `verdict-7.txt`. I would start with Fence the Farm (paint the grass with a finger) and Clock Tower (open with turning the hands).
