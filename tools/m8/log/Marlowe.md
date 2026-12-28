# Marlowe

## Seesaw Park (seesawpark.js), 4 games
- seesaw-park-how-long-how-tall-how-heavy (K.MD.A.1-1): an animal on a seesaw, with a ribbon, a pole and a stone basket. The word in the question picks the tool.
- seesaw-park-measuring-tools (K.MD.A.1-2): drag every tool that gives a number onto a lost thing. Color, name and pretty give none.
- seesaw-park-which-is-heavier (K.MD.A.2-2): weigh parcels, then the heavier one goes on the elephant wagon, the lighter one in the balloon basket.
- seesaw-park-longer-shorter-heavier-lighter (K.MD.A.2-3): stretch caterpillars, add or take stones, hang word flags.
- Weak or untested: the child can load the wagon without weighing (the balloons sink, so a guess shows, but it is not stopped). Word flags need some reading or a grown-up; the letters are drawn to look like their meaning. The numbers in the tools game are steps on the drawing, not real units. Not tried with real children.

## Camp Sticks (campsticks.js), 4 games. Sticks are sides, marshmallows are corners.
- camp-sticks-toast-every-corner (K.G.B.4-1): bring one marshmallow a corner, one stick a side. A spare one shows a double count. One round is a circle, with 0 corners.
- camp-sticks-close-the-chain (K.G.B.5-1): add sticks, then curl the chain until the loose end clicks on the start. Rectangles need long, short, long, short.
- camp-sticks-pull-the-rope-tight (K.G.B.5-2): hook a loop of rope on pegs, then wind it so curvy sides snap straight.
- camp-sticks-star-shapes (1.G.A.1-2): draw from star to star. Any closed shape with the right number of straight sides wins.
- My change to the plan: "draw" is a rope pulled tight and lines between stars, not free drawing, so the shape can be checked fairly.
- Weak or untested: in the chain game all corners curl together, so a child never sets one corner by itself. In the rope game a triangle can use any 3 pegs. Dragging was only tried by the robot and in pictures.

## Shape Safari (shapesafari.js), 4 games
- shape-safari-photo-album (K.G.A.1-1): slide a valley 2.5 screens wide and snap real things for album pages: circle, rectangle, triangle, square, hexagon.
- shape-safari-binoculars (K.G.B.4-2): two lenses that overlap. Clues go on one shape, the other, or both. The color or size clue stays out.
- shape-safari-paint-the-tortoise (2.G.A.1-1): paint lopsided plates by number of sides. One round is boxes, where only cubes get paint.
- shape-safari-the-net-nobody-owns (3.G.A.1-2): drag 4 corners until no ranger (square, rectangle, rhombus) can claim the net.
- Weak or untested: the valley is the same in every round of the album (only the pages change). A square photo is accepted on a rectangle page. The binocular clues need some reading. "Like train tracks" stands for parallel, which is a grade 4 word. The net does not check for shapes the child already made.

## Hide and Squeak (mousehide.js), 1 game
- hide-and-squeak (K.G.A.1-2): mice with clue cards hide above, below, beside, next to, in front of or in back of a chair, tub, piano or dresser.
- For the lead: the skill's own word for "in back of" is on the banned list, so the game says "in back of". If you want the real word, it needs an exception in check.py and in game-robot.mjs.
- Weak or untested: the clue cards are words, with a small picture only in the first two rounds and after a miss. Left and right are not asked (beside works on either side).

## Bonus world: Snow Globe (snowglobe.js), 2 games. A maze that really turns.
Marlowe | snowglobe | Snow Globe | A penguin lives in a giant snow globe with ledges of ice inside. Lay turn cards on the stand (1/4 turn, 180°, 3/4 turn), press the button and watch: the whole globe turns, snow swirls, and she slides to whatever is the floor now. | 4.MD.C.5-2 4.MD.C.7-1
- snow-globe-turn-the-whole-world (4.MD.C.5-2): plan 1 to 3 turns. A card that says 50° for a half turn only makes her lean.
- snow-globe-parts-of-a-turn (4.MD.C.7-1): pick the parts that turn a little door to the flag. Two rounds give one part and ask for the other.
- Weak or untested: all turns go the way a clock goes; there is no turning back. Pom is small on a phone (about 25 px). The brass ring shows 90, 180 and 270 all the time, so a child can read some answers off it. Very old devices may not draw the swirling snow smoothly.

## Second games in my own worlds, 3
- shape-safari-whose-net-is-it (3.G.A.1-1): a net that only Rhino, only Rabbit, or all three rangers can claim. All three only works with a square.
- seesaw-park-fair-start (K.MD.A.2-1): slide caterpillars back to one start line (or take crates from under giraffes), then crown the longest, shortest or tallest.
- hide-and-squeak-ten-mice (K.OA.A.4-2): 10 mice live here, some are on the rug. One cheese for each hiding mouse.
- Weak: Ten Mice uses plus and minus keys for the cheese (a tap or a swipe on the plate works too).

## Lessons
- All 18 games have their own `lesson` lines (why, after two misses) and `how` lines (what to do, for "Watch one first!"), and most questions now have a small reason in them. In the toast game the hand touches a corner and takes a marshmallow, one by one.
- Taps on the real thing: the stone baskets, plates, pegs, stars, corners and photos each answer only where they are drawn. Still wide: a tap anywhere on the cheese plate in Ten Mice adds a cheese, and a tap on the middle of the snow globe shakes it.
- After the voice was cut: the word that decides (long, tall, heavy, longest, shortest, tallest) is now a sign in the picture. The binocular clues and the word flags still need a child who can read a few words, or a grown-up.
