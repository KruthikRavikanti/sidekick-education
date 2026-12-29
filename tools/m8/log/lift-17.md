# Lifter 17: rescue, drive, zip, dayline

**Fire Rescue** (`rescue`, 1 game). Built from zero. Hiccup the baby dragon has the hiccups, every hic makes a little fire, and the only cure is a drink of water.
- The hand pulls the basket of a real ladder up or down a ruler, from where the story starts (new key `from`). All shutters look alike, so only the story tells which window. The right one: glug, glug. Any other: somebody in the tub.
- Hose rounds: drag rolled up pieces onto the end of the hose that is out already (new key `out`). They unroll as long as they are. Too short waters a sunflower, too long makes cake soup. In later rounds steam hides the hose, so eyes alone do not do it.
- Tank rounds (no game has one yet): pull the duck up and the water follows. Too much, and Hiccup floats off like a balloon. The old pump is gone.
- Hidden jokes: the door bell of the house, and tapping Hiccup in the hose rounds (popcorn). Neighbors in towels come down to watch, one more after every round.
- Still weak: the ladder steps are 5 feet, so counting ticks works as well as adding. That is right for grade 2, but it is easy.
FEEL: fire-rescue-longer-or-shorter, do you want to spray the wrong windows on purpose?

**City Driver** (`drive`, 1 game). Built from zero.
- The finger is on the taxi and steers it along real streets. The road behind it is painted, blue for across and pink for up, and the street signs have the same two colors. A loop takes its own paint away again.
- The right corner: a house lights up and stays on the map, so the town fills with the passengers of the day. Any other corner: the octopus car wash, cow yoga, the drum school (15 of them, always the same one at the same corner).
- "Drop off!" waits beside the taxi once the finger lets go. A tap on the taxi honks. The arrow pad is gone; for keyboards the four edges of the town drive one block.
- Still weak: a child can also cut across diagonally, then the taxi climbs like stairs. It gets there, but "across, then up" is less clear in the paint.

**Zip Line Rescue** (`zip`, 2 games). Built from zero, with the sleek look for grade 8.
- A water park at night, the llama is on the roof again. The tower is as wide as it is tall and has 3 × 3 windows, the pool has 4 × 4 tiles, and on the rope hangs a square sail that needs a patch for every one of them. 9 + 16 = 25 is something you can see fill up.
- The hand pulls the end of the rope out along the ground, slides the landing pad, or pulls the roof up. The rope hangs down the wall first, so the known slip (3 + 4) just touches the pad and looks right. Then it is hung up, it sags, and the llama is in the pool.
- With help (rounds 1 and 2, or after a miss) the third square grows live. Later it only shows at Zip!, so the number has to come from the head.
- For sides longer than the rope the camera steps back, because the slip asks for a tower of 25 m. Hold it at the edge and it goes on growing.
- − and + stay as small keys in the corners: with a 15, 8, 17 triangle one meter is 8 pixels on a phone.
- Still weak: rounds 3 to 5 need squares up to 289 and a root, and there is no place to write. A child will want paper.
ASK DEESHA: zip-line-rescue-how-long-a-rope, is the llama funny enough for a 13 year old, or should it be a couch?

**Plan the Day** (`dayline`, 1 game). Built from zero as a small toy theater.
- One whole day is one path over a hill, up from midnight to noon (AM) and down to midnight again (PM), with every clock number on it twice. The two rows with their explanations are gone.
- The hand carries the thing itself along that path. The sky goes from stars to sunrise to blue to sunset, the clock on the house turns (and looks just the same at 7 AM and 7 PM), and in the house you see what happens at that hour.
- Hang it on the wrong half and it happens then: pancakes in the bath tub, soccer in bed, spaghetti with the alarm clock. The right things stay on the path, and at the end the whole day runs by in five seconds.
- From round 3 on the front of the house is closed until the child decides, only the sky helps. After a miss it is open again. Tapping the sleeper gets an answer.
- ◀ and ▶ appear only once the thing hangs, for keyboards and shaky fingers.
- Still weak: the first question says "7:00 AM" outright, so round 1 is about finding the side. That was so before, and it is a soft start. The numbers on the stones are small on a phone (about 15 pixels), the sign with the time is big.
FEEL: plan-the-day-am-or-pm, is it fun to carry the pancakes through the whole night just to look?

**For the lead**
- `KIT.md` still describes the four worlds the old way (arrow pad, pump, dial, two rows of buttons). New keys worth telling the game writer: `from` for a ladder round (where the story starts) and `out` for a hose round (hose that lies there already). Both are in `worlds.json`. The old keys all still work.
- Three of the four worlds had no line in a verdict file yet, so City Driver, both Zip Line games and Plan the Day are in `final/verdict-lift-17.txt`.
- A small trick that was useful four times: an unseen `drag: 'free'` sprite over the thing, with my own pointermove listener. The finger, the robot and the lesson's hand all do the same real drag (see `handle` in the four files). It could live in core.js one day.
- Not tested: a real phone and a real child. Everything else (robot on two seeds, lessons, opening examples, odd numbers, each crew of Fire Rescue alone) is clean.
