# Soren: real lessons for the older worlds
19 shells, 47 games. Every kind of round has its own `how` (the opening example) and its own `lesson` (after two misses), made from its numbers.

## What I did besides the words
- **Sister rounds.** Scale, rocket, bus, fence, snail, hills, tank, dayline, mixer and shootout make their own rounds, so they now have a `demo` too: the same kind of problem (same zero, same roll-over,
  same side of the hilltop) with numbers the game does not ask. The opening example no longer gives away round 2 there. Scale is the exception: it uses another round, because its stories are written by hand.
- **The hand works the way a person explains.** Scale: takes from both sides first, then sets the number. Fence: side by side, row by row, and the pen fills up. Tank: lifts, then fills layer by layer.
  Mixer: batch by batch. Rocket: a full tank spills left, an empty one opens the hundred first. Dayline: looks at the same time on the other row first. Word Lab: "helpful" first, then "not helpful".
- **Pictures in the lesson only.** Frog, two jumpers: the pads light up as the flag goes by. Shootout: a number line lies on the grass, 0 in the middle.
- **Taps land on the real thing.** Frog: a pad, or the frog. Back in Place: the toy. Rocket: the tank. Fence: the fence line or a square of the pen. Aquarium: the cubes. Bus: someone in the line, or someone with a bell.
- **Museum Heist opens with the plan** (the lead's idea, 3:50 PM): P E M D A S on four pages, one tiny sum each, while the crew member tiptoes along the bottom to the picture frame. The letters then hang below the hall and
  the one whose turn it is lights up. `rules: false` brings the old three tiptoe steps back. The clapper key shows the pages again from round 2 on.

## Small repairs on the way
- Snail Trail: in round 2 the hand pointed at the big hop for 7/100. That is the very slip the game is about. It points at the small step now.
- Fence: "gap" is a word we do not use. It says "hole" now.
- Rocket: one premise and two outros in the games had sentences of 15 to 17 words. Penalty Kicks: one of 20. All shorter now.
- Frog: 24 and 25 were written on top of each other. The number next to the bug now steps aside.
- Missing Coins: the outro had one sentence of 15 words. It is two now.

## Weak spots
- Digit Duel, Heist, Headline Desk, Paragraph Burger and the other `K.build` shells still use another round of the game as the example. With 4 guided rounds a child may meet it again.
- Paragraph Burger: a card that does not fit slides out by itself, so a second try often wins and the lesson is seldom seen.
- Bus: any rider with a bell can be tapped, but the last one in the row always gets off first. That keeps "top deck first" true, and a sharp child may notice.
- Penalty Kicks: its sister kicks and their number line are written by hand in the game (`sisters`). A new game on that shell needs its own, or it falls back to `why`.

## For the lead
- `intro.mjs` taps the warm-up exactly three times and only knows `pick1` and `play`. It stops at Museum Heist (four pages), Mountain Road, Fence, Aquarium and Snail (their own warm-up toys). `lesson.py` does test their openings.
- `HANDS` in look.js still counts a tap anywhere for `tank`, `fence` and `rocket`. My shells lay a stricter area on top, so those three rows can go.
- `KIT.md` does not know `rules` (heist), `sisters`, `teachMe` and `line` (shootout) yet. They are in the comment on top of each shell.
- `intro.mjs` would work for a warm-up of any length if it reads the number of taps from `steps('solution')`.

Last check, on the finished files with the newest shared code: 47 of 47 games clean in `check.py --quick`, 47 of 47 in `lesson.py`. Not run: the long check on two seeds.
