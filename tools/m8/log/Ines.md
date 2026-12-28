# Ines

Test setup note: this container already had Chromium and Playwright 1.63 installed, so I pointed setup.sh at those. A local shim (outside the repo)
drops the `serviceWorkers: 'block'` option, because that Playwright version throws in a sandboxed page. Nothing in the repo changed for this.

## Lighthouse (lighthouse.js), 5 games
- Open the Light (4.MD.C.5-1): swing or stretch the little light to match Grandpa's. Making it longer never opens it. On a check his opening slides over yours.
- Turn the Light (4.MD.C.5-2): turn the beam round a bay from above; only the animals in the slice wake up.
- 360 Little Lamps (4.MD.C.5-3): a ring of exactly 360 lamps, a giant ring that also has 360, then fog and only a counter.
- Brass Protractor (4.MD.C.6-2): slide the tool so its center mark is on the corner, then turn the ray. Off center, the beam really points somewhere else.
- The Dark Part (4.MD.C.7-2): fill the dark part of a corner, a straight wall or a circle. Too much wakes the cat. In fog only the number shows.
Weak or untested: the protractor has one scale, not two, so reading the other scale is not practised. In Open the Light a round with "bigger" or "smaller"
has many right answers. Angles go in steps of 5 or 10. Played only by the robot and by my own pictures, never by a child or on a real phone.
Later pass on Lighthouse: the little lighthouse is now the drawn host, and Grandpa, you, corner, center mark, start and "all 90°" are written in the pictures.

## Robot Chef (robotchef.js), 3 games
- Boxes First (5.OA.A.1-1): numbers are piles of food, ( ) [ ] { } are lunchboxes inside lunchboxes. Push two foods together to do that step.
  Pushing through a box wall breaks it and the pile at the end is another pile (22, not 30).
- Write the Order (5.OA.A.2-1): lay number and sign tiles on a card, drag a box round the part that goes first, Bolt cooks exactly that. (8 + 7) × 2 counts too.
- Do Not Solve It (5.OA.A.2-2): closed boxes to stack, a cutter for ÷, crumbs for +. The order's tower stands beside the child's.
Weak or untested: in Boxes First the arithmetic is done by Bolt; the child only decides the order of the steps. Write the Order has room for three numbers and one box.
The food dots get small in the longest order (2 × {20 − [3 × (1 + 4)]}).
