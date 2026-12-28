# Pip's log

## Dino Parade (dinoparade.js), 6 games
- One to Twenty (K.CC.A.1-1), A New Ten (K.CC.A.1-2), Turtle Stones (K.CC.A.2-1), Paint the Tens (K.CC.A.2-2), Berry Baskets (1.NBT.A.1-1), Lava Wheels (2.NBT.A.2-1).
- Six different hands: crack eggs, turn two wheels, drag turtles, swipe paint, berries into baskets and crates, drag hot balls over three wheels.
- Numbers are spoken with the device's own voice. Tested only for errors, not by ear. "20, 10" for the twenty-ten dino depends on the voice.
- Weak: Berry Baskets has four keys and three piles, the busiest screen of the six. In Turtle Stones a first grader who drags on a small phone may cover the number with the thumb.
- After a miss in A New Ten and Lava Wheels the child has to take dinos back one by one with the arrow key.
- KIT note: an svg group with a transform attribute and a k-bob, k-shake or k-pop class jumps, because the animation replaces the transform. Put the class on an inner group. P.at(..., 'class="k-bob"') and P.cloud / P.fish / P.balloon with a class have the same trap.

## Duck Pond Hats (duckhats.js), 4 games
- One Hat Each (K.CC.B.4-1), Cookie Count (K.CC.B.4-2), Windy Day (K.CC.B.4-3), One More Hat (K.CC.B.4-4).
- Weak: in Cookie Count the child can find the last hat by looking for the biggest number, which is right but easier than remembering it. In Windy Day a child may recount the ducks; the game cannot tell.
- Ducks in the crowd shape come close to each other at 11 ducks; every one still has its own tap area, checked at 360 px.

## Pearl Divers (pearldive.js), 4 games
- Hungry Clams (K.CC.A.3-3), Line Them Up (K.CC.C.6-2), Counting Rope (K.CC.C.7-1), Two Towers (K.CC.C.7-2).
- Weak: Two Towers asks for two things in one card line (show both, then crown one). In Line Them Up the child may crown a clam before lining up; then the pearls line themselves up after the miss, on purpose.
- The Counting Rope shows the knot numbers only in round 1 and after a miss; from round 3 a child reads just the number on the chest.

## Seal Show (sealshow.js), 6 games
- Toss the Rest (K.OA.A.3-1), Make a Poster (K.OA.A.3-3), Honk Honk (K.OA.A.5-1), Hop Back (K.OA.A.5-2), Swap Places (1.OA.B.3-1), Number Family (1.OA.B.4-2).
- Weak: Honk Honk is for quick facts, but nothing measures speed; hats hide the balls instead. A child can still count five fingers. In Number Family the last three rounds need five drags each, more reading than the rest of the world.
- Posters of rounds played in the same sitting show their number sentence; a round opened on its own shows a star instead.

## Second pass on all worlds
- After a miss the part that does not fit goes away by itself (dinos run back to their eggs, spat-out pearls stay out), so nobody has to undo step by step.
- The helping hand comes back after a miss in every guided round.
