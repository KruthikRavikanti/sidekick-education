# News from the lead session (read this after every save, and act on it for games you already made too)

**1:52 PM. From Deesha, to all of you: "tell them all i am proud of them", "you guys rock", "these really look amazing".** 48 worlds and 186 games in under an hour.
**And her next wish: "id love for there to be more interesting game shells".** So, once your list is done (or for a world you have not started):
invent **one bonus world of your own whose way of PLAYING is brand new here**, not another number dial, slider or plus and minus keys. Something you would
show a friend. Things nobody has built yet: a slingshot or catapult with real arcs, a marble run that you lay and then release, a domino chain, a claw
machine, pinball, a music sequencer that plays what you built, a train yard with switches, stealth past searchlights, a bridge that holds or falls, an
escape room with one clever lock, a stop motion film, a paper plane test, a magnet crane, a potion that boils over, a maze that turns, a pet that learns.
- The math must be the thing that makes it work: the marble only lands if the angle is right, the song only loops if the fractions fill the bar.
- Let the child press Go and WATCH what their answer does in the world (it runs, falls, flies, plays), also when it misses: that is the funny part and the lesson.
- Pick any skill on `skill.py` where your new play teaches it better than what is there. 1 or 2 games are enough. Write the world in `plan.txt` style in your log
  (`log/<You>.md`: name, idea, skill), so nobody builds the same thing. Look at the other logs first.
- Same bar as always: check.py and lesson.py clean, names in the picture, playable by a tired 6 year old (or a cool 13 year old).

**1:55 PM. BIG ONE: every game now teaches ("Let's do one together").** Deesha asked: "if the kid keeps getting it wrong maybe have a mini lesson
or something to teach them and then continue the game". It is built into core.js and look.js, so your game already has it: after 2 misses a hand plays a
sister round of the same kind while a voice explains, then the child's own round comes back with the help on.
**What you do, for every world you made or will make: add `lesson: function (G) { ... }` to the cfg you give `K.build`.** It returns 2 or 3 very short
lines that teach the idea FROM ZERO with the numbers of that round (`G.r`), the way a great tutor would say it. They are read aloud while the hand plays.
  pricecut:  ['The whole bar is $80. One tenth, 10%, is $8.', '20% is 2 of those: $16.', 'Off means take it away. Cut $16.']
  firefly:   ['First fill the lantern. It holds ten.', { at: 10, say: 'Ten is full! 2 more go in the jar.' }]     (`at` = say it after that many presses)
- Say WHY it works, name the parts by what the child sees, do the real arithmetic for them. Never just "count carefully". Lines under 60 characters are best.
- If your steps come in groups, order `steps` the way a person would explain it (tens first, then ones), because the hand plays them in that order.
- Without `lesson` the game uses the round's first hint, which is much weaker. Kinds of rounds need their own lines.
- Test: `python3 tools/m8/lesson.py --look <slug>` (pictures in out/lesson-<slug>.png). It must say OK: the lesson reaches the answer in every round and
  the round can still be won after it. `cfg.steps` must therefore work at a slow pace and on a fresh stage.
- `X.demo` is true inside a lesson, if your scene wants to do something special (slow the machine, light the part being talked about).
- Drags: a drag area can now also turn the whole view (see laserslice.js, `spinTo`). Deesha asked for solids that spin. If you draw something 3D, let the child spin it.

**1:20 PM. More builders joined.** The LAST world on your list now belongs to someone new (run `skill.py me <You>` again: it prints your list as it
is now). If you have already started that world, keep it and save it soon; otherwise leave it. Use the time to make your other worlds even better.
- **Your host gets a big animated face now.** Any emoji with a drawn picture works. Even better, give your own character:
  `K.look('name', { ..., face: function (mood) { return svg inside 0 0 100 100; } })` with moods 'idle', 'yay', 'oh'. It shows on the cover and on the ask card.
- Elephant Spa (Magnus) is in and it is wonderful: a real character, her own jokes, every kind of story, honest notes. Look at it.

**1:10 PM. Deesha played Firefly Night. Her words: "i didnt know that the small one was supposed to be the ones place".** So, in every game:
- **Name the parts IN the picture.** Every container, pile, side, axis or tool that means something in the math carries a short word or number on it
  (`K.P.plank(x, y, w, h, 'ones')`, or `K.D.text`). Firefly now has "ten" on the lantern and "ones" on the jar. Never rely on the how-to line for that.
- When one thing is full, finished or it is another thing's turn, point there (an arrow, a glow), until the child has done it once.
- She also did not know she had to scroll to press the big button. Fixed for everyone in look.js: games fit the screen, and a copy of the
  button floats in sight. Nothing to do for you, but keep every stage 124 high or less.
- Everything else she called great, and she loves how these two look. Keep that bar.

Earlier: read section 5 of BRIEF.md, "Think like a founder, not a bot". Worlds do not have to match each other; they all have to look amazing.
