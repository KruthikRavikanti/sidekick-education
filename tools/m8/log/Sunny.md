# Sunny

## Setup note
The cloud image already has Chromium and Playwright, so I did not download another copy. I pointed `/home/claude/pw165` at the installed one. That version's
"block service workers" option throws inside a sandboxed page, so my local copy leaves that option out. Nothing in the repo changed for this.

## Parrot and the Crew (piratecrew.js), 4 games
- write-it-down (3.OA.A.2-3): deal coins by swiping the chest, then drag the picture's own numbers onto the plank. 30 ÷ 6 = 5 is taken as right too, because it is true of the picture.
  Weak: once dealt, only the order of three tiles is left to think about.
- four-little-boats (3.OA.B.6-2): seat three number pirates in ×, ×, ÷, ÷ boats. The third pirate hops in alone. Twins (8, 8, 64) get two boats.
  Weak: boats tip only after the button, and the number pirates are small on a phone.
- up-the-mast (3.OA.C.7-4): the parrot climbs to "how many each", then the coins are dealt. Weak: with 9 or more pirates the piles are small.
- ropes-and-buckets (3.OA.A.3-3): ropes on a ruler, buckets in a barrel, planks to an island. Weak: weight and money are not in it, only length and liters.
- Not tested: a real child, a real phone, sound by ear.

## Ferris Wheel (ferriswheel.js), 4 games
Turbo the hamster turns the wheel. One more ride of the fair lights up after every round. The plan's idea was only "light two colors and add"; I added the bell on the tower,
so the total is set by hand and the real riders push the puck up to it.
- ring-the-bell (3.OA.C.7-3): sweep the wheel into two colors, set the bell to all riders. Weak: painting is help, nobody has to use it. The last bit is the ±1 key, a finger cannot hit 56 exactly.
- easy-order (3.OA.B.5-2): drag one number onto another, the riders regroup into tens or fifteens. Any order wins. Weak: the pair's product is shown, so only the last step is worked out by the child.
- trains-of-ten (3.NBT.A.3-1): pull the trains longer, slide 72 to its place. Weak: 9 × 8 = 72 is told, only the place is decided. With 9 trains the 10s on the cars are small.
- ten-tens (3.NBT.A.3-2): ten ten-cars fill a wheel of 100, then three number drums. Capped at 600 so the wheels stay readable.

## Light Board (lightboard.js), 2 games
Bulby the host dims on a miss. Even bulbs are gold, odd ones pink. A letter of BRAVO lights up after every round.
- hear-the-pattern (3.OA.D.9-1): light the next bulbs, flip the switches under the columns the 5s use, light the slide of 7s in an adding table. Then the wall plays the pattern.
  Weak: finding all the 7s can be done by reading, without seeing the slide. The multiplication table is only there as a hundred chart, not as a grid of products.
- always-even (3.OA.D.9-2): cut the wall into two equal parts and the machine tests the cut on other widths. A cut down the middle works for 6 and breaks at 7.
  Weak: on the wall with 8 rows the bulbs and the cut handles are small. Swiping is easier than tapping there.
- Not tested: how the rhythm really sounds.

## Stair Castle (staircastle.js), 6 games
Dot the dragon cannot fly yet, so she climbs the towers. An uneven step makes her bump her nose. She jumps higher after every round and flies after the last one.
- what-is-the-step (GA-1-PAR.3.2-1): slide a flag up (add) or down (take away) until one step fits every tower. Weak: this one is a slider with keys.
- keep-climbing (GA-1-PAR.3.2-2): put on or knock off a brick of 1, 2, 5 or 10. Weak: with steps of 10 the single bricks are too thin to see, only the tens are drawn.
- build-your-own (GA-2-PAR.4.1-1): drag every tower, any step wins if it is always the same. Later the last tower is fixed.
- the-crooked-tower (GA-2-PAR.4.1-2): set the rule and fix the one tower that breaks it. Weak: the crooked tower is always the fourth one, a sharp child may notice.
- follow-the-rule (4.OA.C.5-1): stack copies of the last tower for ×, copy and add bricks for +. Weak: +6 needs many taps.
- flags-in-the-clouds (4.OA.C.5-2): hang odd or even flags before the clouds blow away. Only odd and even, no other hidden features.

## Bonus world: Pulse Crew (pulsecrew.js), 2 games, please pick something else
pulsecrew | Pulse Crew | Draw the wire: a winding light strip on a stage grid, one square a meter. A pulse races along it in real time and the lamp must fire right on the drop,
so the strip has to be speed × beats long. Two pulses with two speeds need two lengths. | 6.RP.A.3-3 7.RP.A.1-1
- on-the-drop (6.RP.A.3-3): 6 m in 2 beats, drop on beat 5, so 15 m. Many ways to draw it. Weak: only constant speed, no unit price.
- split-second (7.RP.A.1-1): 1/2 m in 1/4 beat. The lamp may be 2 squares away and still need 8 m.
- Weak: a path can only have lengths that are odd or even like the shortest one, so the speeds are picked to fit. No diagonal lines.

## Mini lessons
Every kind of round in my five worlds has its own lines. I read all of them for every round and checked the numbers.

## For the lead: the voice skips × ÷ −
`speak` in core.js turns every character outside plain ASCII into a space, so "7 × 8 = 56" is read as "7 8 = 56", in lessons and on the speaker button, for all builders.
In my lessons I say "times", "divided by" and "minus" instead. A real fix would be in `speak`: replace × ÷ − with words before the last replace.

## After Deesha's second round of wishes
- Every sum has a small reason now (a duck to save, cake on the island, a whale bath, Dot's teddy on the last tower), and most of those things are in the picture.
- Every kind of round has `how` lines for "Watch one first!" and `lesson` lines for the lesson after two misses.
- Some last rounds have 4 or 5 variants, so a lesson nearly always finds a sister round. In a few cases (even plus even, coins in bags, planks) it can still replay the child's own round.
- The voice also drops the curly apostrophe, so my shells use the plain one.
