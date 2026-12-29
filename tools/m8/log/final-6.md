# Final 6 of 16

45 games, all played from start to finish (check.py on two seeds, lesson.py). All 45 are clean. I looked at the picture sheet and the opening film of my games, and tapped every thing that can be dragged once: a tap only picks it up, nothing jumps.

## Mended
- **Bus Stop** (3 games): a tap on the bus beside the riders with a bell did nothing. Now the bus shakes and the bells grow for a moment.
- **Spider Web, Twig Frames**: round 1 asks for parallel sides, but the example showed the square leaf and perpendicular. Now it shows parallel (`like`).
- **Rewind Room, Find the Frame**: the words said "Red means the jump does not fit" over a film where everything was green. Now the example has a bad jump, and each line comes when it happens.
- **Melon Ninja**: two lines came at once in tiny letters. Now one before the slice, one after.
- **Cold Front, Two Questions**: the two answers looked like buttons. Now they are tags with a hole.
- **Penguin Pool, Say the Square**: "centimeters measure a line like this" ran over its white label.
- **Cape Shop, Beat the Goose**: "New bet!" is now "New dare!" (no betting).
After that I played all 21 games of Cold Front, Melon Ninja, Penguin Pool, Rewind Room and Spider Web, and all 3 of Bus Stop. Clean (the 21 on one seed, my own on two).

## For the lead
- **In 8 older worlds "Watch one first!" comes too early.** 3 seconds after Play, while the child is still picking a car or an animal, the example starts by itself. Nothing breaks, but it feels like being interrupted.
  Tester 7 already mended half of it in some of these worlds: a pick that is finished is not asked again. I measured again after that save, and the example still starts too early in all eight.
  I saw it in one game of each: `bus`, `choco`, `fence`, `hills`, `shapes`, `snail`, `tank`, `vote`. The robot does not notice, because it never waits. `downhill` and `mammoths` are fine.
  Reason: their rounds have no `gated`, so look.js counts 1.5 seconds from the start. `zap.js` shows how to do it: `gated: gate`, a `comeBack` that sets `again`, and `made[index].started()` when the opening step is over.
  I left it alone: eight worlds that are mostly not mine, and Tester 7 and you are in some of them right now.
- `intro.mjs` stops with an error in Fence the Farm and Mountain Road, because their warm-up key is not called `play`. Only the camera, not the games.

## Still weak
- MENDED (was unclear): choreo-never-cross, the keys said A−, A+, B−, B+. Now round 1 has one loose dancer, and each key is a picture of the dancer it moves with an arrow.
- MENDED (was unclear): turtle-trek-equal-hops had three jobs in one round. Now round 1 is only hopping (the sign adds up by itself), round 2 adds the hop size, round 3 the number. The number reels sleep until the first hop.
- MENDED (was unclear): ice-palace-two-rooms, a child stretched two rooms and also dialed a total at once. Now round 1 is one room, round 2 two rooms, and from round 3 the total wakes up once the palace is covered.
- FEEL: stair-castle-follow-the-rule, is copy, press, next four times in a row fun or long?
- The five MID games are in `final/verdict-6.txt`, each with what would make it better: Block Zoo, Fence the Farm, Hotel Elevator, Mountain Road, Stair Castle.
  I read your note about lifting them, but my own task says no new features, so I stopped here. They are free for whoever may build.
