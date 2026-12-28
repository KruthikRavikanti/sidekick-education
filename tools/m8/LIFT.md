# The lift: no middling game left

Our testers were honest: most games are FAB or GOOD, and a small group is MID. Nearly all of those are older worlds where the child presses + and − and watches. The math in them is right and Deesha approved them once.
What is missing is the hands. **You give each world on your row new hands**: the child does the math on the thing itself, and something silly or beautiful happens because of it.

Read first: `BRIEF.md` (how a shell is built, "Set up"), the top half of `NOTES.md` (what Deesha asked for), `backend/games/kit/KIT.md` from "A magnifying glass" to the end of "Game shells", and one or two worlds everybody loves for how they feel:
`firefly.js`, `splashzone.js`, `toyskyline.js`, `lighthouse.js`, `cuckoo.js`. Then your worlds, their games, and their line in `tools/m8/final/verdict-*.txt`.

## What stays
- The shell's name, its round keys and game keys, its games' skills and traps. Every game that uses the world must still work **with its `game.js` as it is**, or with small changes that make it better.
- What each picture teaches. If the old picture was right, keep it and let the finger touch it.

## What changes
1. **The finger does the math.** Lay it, pour it, paint it, stretch it, carry it, turn it, cut it, stack it. Not: press +10 and +1 to a number. Buttons stay only as a second way for keyboards and the robot (`K.hot`, `K.touch` do both at once).
2. **The world shows the slip.** A miss plays out as a funny scene that says why, in the picture, not in words.
3. **One new idea per round.** If a round asks for two things, the second one appears when the first is done.
4. **It looks like our best.** Use the new look (`K.look`, `K.view`, painted pieces `K.P`, effects `K.fx`), a real place with light and depth, a character with a face. Things to drag look like things, never like buttons. A tap on a thing picks it up, it does not send it away.
5. **The main button is where the finger already is** (`X.go`). Very little to read. A reason for every sum.
6. Real lesson words (`lesson`, `how`), an opening example under 14 seconds, and `cfg.like` for a sister round if you can.

If a world would be better built from zero in its own file, do that: same file name, same round keys.

## For each world
1. Say to yourself in one sentence what the hand does and what silly thing happens. If the sentence is boring, find another one.
2. Build it. Look at every kind of round (`tools/m8/out/<slug>.png`, `node intro.mjs <slug>`, `lesson.py --look <slug>`). Would a child smile? Would they know what to do without reading?
3. `python3 tools/m8/check.py <all its games>` (full, no --quick) and `python3 tools/m8/lesson.py <all its games>` say OK.
4. Change its tags in `backend/games/kit/shells/worlds.json`, only your world's entry: `actions`, `things`, `oneLine`, `kinds` (what the hands do now). Words only from `vocab.json`. Do not run the shelf build, the lead does that.
5. Change its verdict line honestly in the verdict file it is in: `slug | FAB | was MID, the child paints the grass now`.
6. `bash tools/m8/save.sh "Lift: <World>, <what the hand does now>"`. Then the next world.

Log: `tools/m8/log/lift-<number>.md`, a few lines per world: what the hand does now, what is still weak. `ASK DEESHA: <slug>, <one short question>` when you are unsure about a feel. She loves being asked.
Two worlds that make a child laugh are worth more than three that are fine. If time runs long, do your row in order and leave the last one as it was: never save something half done.
Never touch `core.js`, `look.js`, `pieces.js`, `kit.js`, `kit.css`, `main` or `game-shells-all`. No em dashes, no unkind words (BRIEF.md has the list). When your row is done, stop.

## Rows (the ideas are a start, better ones are welcome)

**1.** `fence` (Fence the Farm): paint the grass row by row with a finger, a goat eats the bare spots; pull fence off a roll around the outside. `garden` (Garden Plots): pull the bed bigger with a finger, plants pop up in rows. `hills` (Mountain Road): give the car a push on the real hill and feel which valley pulls it.
**2.** `blockzoo` (Block Zoo): turn and drop the triangles into the tummy by hand, the animal wakes up. `munch` (Shape Muncher): toss shapes into a big picky mouth that spits out the ones that do not belong. `pizza` (Pizza Party): cut with a wheel and carry slices to each friend.
**3.** `candy` (Candy Factory): tip candies into boxes of ten by hand. `movers` (Moving Day): pack the toys into boxes of ten yourself. `stickers` (Sticker Shop): peel strips and singles off the sheets, ten singles snap into a strip.
**4.** `hotel` (Hotel Elevator): a real, tall, moving elevator to pull up and down, ten floors in one big pull. `clocktower` (Clock Tower): turn the big hands from the first round. `socks` (Laundry Day): hang the socks in pairs, the lonely one's foot stays cold.
**5.** `jelly` (Jelly Tower): pour the jelly in every round, the tower stands in 3D and wobbles. `tiny` (Tiny House): lay tiny copies end to end until the real size stands there. `blanket` (Nap Time): lay each block from nose to tail yourself.
**6.** `duel` (Digit Duel): the cards clash place by place, biggest place first. `dragon` (Dragon Daycare): each hatchling lies down along the ruler. `towers` (Level the Towers): push the blocks from high towers into the holes; for the middle one, the ends hop away in pairs.
**7.** `wand` (Wand Shop): coins slide over the counter, the paid wand casts something silly. `bank` (Piggy Bank): hide the pennies until they are needed, break a coin with a hammer. `freethrow` (only `free-throw-lab-build-the-experiment`): one new setting per round.
**8.** `lunchbox` (Mystery Lunchbox): drag real boxes and loose things off the trays until both sides show one box. `machine` (Mystery Machine): build the pipes, one dial in rounds 1 and 2, the second one from round 3 on. `pitstop` (Pit Stop): tires first, fuel from round 2 on, and roll the tires on by hand.
**9.** `shootout` (Penalty Kicks, only what a math question needs): pace the distance with your own feet or aim the ball along the line, not four numbers in a goal. `recycle` (Clean-Up Crew): drag the litter to the bin and see it on the circle of a half. `wordlab` (Word Lab, reading): word parts are dragged on and click together, and the new word does what it says.

## Second wave: no world that is only buttons

These older worlds are clear and correct, and testers called most of them GOOD. But the child only presses keys. Same job, same rules: the finger does the math on the thing itself.

**10.** `oven` (Bakery Oven): turn the clock hand and the minutes run, the bread rises and browns. `picnic` (Picnic): lead each ant to its ladybug partner, deal the treats out by hand. `snip` (Snip and Slide): turn the twin shape with two fingers' worth of drag and lay it on, then sweep over the rows to count them.
**11.** `balloon` (Hot Air Balloon): throw the sandbags over the side, hang gas bottles on, the basket really rises. `giftwrap` (Gift Wrap): fold each face of paper onto the box. `eggs` (Egg Hunt / nests): deal the eggs into the nests by hand.
**12.** `dispatcher` (Station Dispatcher): drag the train along the line, hop by hop. `lemonade` (Lemonade Stand): squeeze lemons and pour scoops into the jug, taste it (sour face, sweet face). `smoothie` (Smoothie Bar): set the marks on the glass by hand and pour to them.
**13.** `mixer` (Paint Mixer): pour the cans, the color mixes under the finger. `kitchen` (Order Up): lay the toppings on the parts. `scale` (Mystery Chests): lift coins off both sides together, the beam swings.
**14.** `choco` (Chocolate Bar): drag the knife across the bar, snap it, hand the pieces out. `deli` (Sub Shop): the knife follows the finger on the real sub. `corners` (Corner Tear): tear the corners off and lay them side by side on a line.
**15.** `heist` (Museum Heist): hop over the laser beams in the right order with your finger. `vending` (Vending Machine): push a coin in and see what comes out, feed the odd one twice. `junk` (Space Junk Sort): throw the junk into the bins, it floats.
**16.** `snail` (Snail Race): push the snail along its trail. `stage` (Story Stage): bring the actors on and off by hand. `gallery` (Art Gallery): drag out the whole block of squares in one move.
**17.** `rescue` (Fire Rescue): raise the ladder with a finger, a bigger little scene when it does not reach. `drive` (City Driver): steer the taxi along the streets with a finger. `zip` (Zip Line Rescue): pull the rope tight between the two towers, build the squares on the sides. `dayline` (Plan the Day): slide the things of the day along the clock line.
