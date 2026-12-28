# Ines

Test setup note: this container already had Chromium and Playwright 1.63 installed, so I pointed setup.sh at those. A local shim (outside the repo)
drops the `serviceWorkers: 'block'` option, because that Playwright version throws in a sandboxed page. Nothing in the repo changed for this.

## Lighthouse (lighthouse.js), 5 games
- Open the Light (4.MD.C.5-1): swing or stretch the little light to match Grandpa's. Making it longer never opens it. On a check his opening slides over yours.
- Turn the Light (4.MD.C.5-2): turn the beam round a bay from above; only the animals in the slice wake up.
- 360 Little Lamps (4.MD.C.5-3): a ring of exactly 360 lamps, a giant ring that also has 360, then fog and only a counter.
- Brass Protractor (4.MD.C.6-2): slide the tool so its center mark is on the corner, then turn the ray. Off center, the beam really points somewhere else.
- The Dark Part (4.MD.C.7-2): fill the dark part of a corner, a straight wall or a circle. Too much wakes the cat. In fog only the number shows.
Weak or untested: the protractor here has one scale (Walk the Arch, below, has both). In Open the Light a round with "bigger" or "smaller"
has many right answers. Angles go in steps of 5 or 10. Played only by the robot and by my own pictures, never by a child or on a real phone.
Later pass on Lighthouse: the little lighthouse is now the drawn host, and Grandpa, you, corner, center mark, start and "all 90°" are written in the pictures.

## Robot Chef (robotchef.js), 3 games
- Boxes First (5.OA.A.1-1): numbers are piles of food, ( ) [ ] { } are lunchboxes inside lunchboxes. Push two foods together to do that step.
  Pushing through a box wall breaks it and the pile at the end is another pile (22, not 30).
- Write the Order (5.OA.A.2-1): lay number and sign tiles on a card, drag a box round the part that goes first, Bolt cooks exactly that. (8 + 7) × 2 counts too.
- Do Not Solve It (5.OA.A.2-2): closed boxes to stack, a cutter for ÷, crumbs for +. The order's tower stands beside the child's.
Weak or untested: in Boxes First the arithmetic is done by Bolt; the child only decides the order of the steps. Write the Order has room for three numbers and one box.
The food dots get small in the longest order (2 × {20 − [3 × (1 + 4)]}).

## Constellation (constellation.js), 6 games. Across is orange and up is blue everywhere
- Star Rover (5.G.A.1-1): roll a rover across, beam up, light the missing star of a picture. Points on both axes and the origin are in.
- Sky Map (5.G.A.1-2): stick fallen stars on the map, and write the pair of a star. Later the axes have no numbers. A star one step off makes a funny fox.
- What the Star Says (5.G.A.2-2): a graph beside a living scene (flower, balloon, trail, tank). Set the scene and the sentence to match the star.
- Comet Hops (5.OA.B.3-1): two comets, two rules, three hops each.
- Star Partners (5.OA.B.3-2): tie partners with threads; right pairs make a straight line, a mixed pair makes a kink.
- The Star Lens (5.OA.B.3-3): one × or + for all beams at once. + 3 fits one pair only.
Weak or untested: all patterns start at 0 and grow. In Star Partners the stars plot themselves after a pair is tied. The numbers on that small graph are small.

## Luge Run (luge.js), 3 games
- Photo Finish (5.NBT.A.3-2): park a sled with three cameras (tenths, hundredths, thousandths), then spin the sign. A tie (0.6 and 0.600) is in.
- Roll to the Flag (5.NBT.A.4-1): zoom until the flags fit the place, then push downhill to the closest flag. Halfway and 0.962 to 1.0 are in.
- Build the Hill (5.NBT.A.4-2): the halfway flag is the top of the hill. Place it and the sled, let go, and it rolls the way it rounds. 0.849 is in.
Weak or untested: in Photo Finish the two numbers always share the whole part. In 0.849 the sled and the top are almost on one spot; the tiny step keys help.

All 20 games have their own `lesson` and `how` lines, one set for each kind of round, and the questions now give a reason (a star fell, the scoreboard shows tenths, ships are coming).

## Bonus world: Fireworks Barge (fireworks.js), 2 games, grade 6. Plan a show, press play, watch it over the water
- Burst Together (6.NS.B.4-2): lay coral and blue cues on a beat strip until both rows end on the first shared beat. Go live plays the whole show.
  The golden shell opens only there. A plan as long as the product still ends together, but the crowd fell asleep after the first time.
- Right on the Beat (6.NS.B.3-1): set a time code to the hundredth so a rocket bursts on the beat (subtract) or a drum hits with the crackle (add).
  A decimal point out of line is a burst 0.45 s early. There is a rehearse key in every round but the last.
Weak or untested: with reduced motion on the device the show jumps to its end. In Burst Together the rows are drawn to scale, so the last round can be solved by eye.

## Bonus game: Lighthouse, Walk the Arch (4.MD.C.6-1)
- A protractor with BOTH scales. Pick an end, walk a friend to the light and count. From the far end you get 120 for 60. This covers what Brass Protractor leaves out.
Weak: the steps are 5 degrees, so exact readings like 62 are not in.
