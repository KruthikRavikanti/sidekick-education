# Final test, share 3 of 16 (tester 3)

**45 of 45 clean** (`final.py 3 16`: two robot seeds, a miss and a fix, random taps, the lesson). The first run had no FIX at all. Everything I mended came from looking at the pictures, the openings and the child's first turn.
Each world I touched was played with all its games afterwards. After other testers' mends came in, I played what had changed again.

## Mended (small things, in the games and world files)
- **snip** (Quilt Shop, all three): on the child's own first turn the patch was already cut and "5 × 4 = 20" stood there. The lead fixed the reason in core.js at the same time, so my own fix is out again.
  Slanted Patches also taught triangles in its opening pages, though no triangle ever comes. Now it has three pages, not four.
- **luge** (Roll to the Flag): the opening example was 12.65, right on top of the hill, while the line said "push it down to the closest flag". There is no closest flag there. Halfway is its own sort of round now, and it has its own line.
- **scoutreport** (Steady or Wild): the first thing to watch was five games that are all 8, so a spread of 0. Now it is a team that is really spread out. The spread of 0 waits in the last round.
- **machine** (Build the Rule): the opening said "turn the dials until the rule fits". Now it says why: "1 more in, 2 more out. So times 2." Merged with tester 4's change in the same line.
- **rivals** (Spread Jumps): "stride" and "MAD" came as two new words in one line. Now: "One spread (MAD) is 4. Pull the yellow pole out to 4." Questions are two lines, and "MAD 4" stays together.
- **mixer** (Paint Shop): the question had three lines, now two.
- **candy** (Open a Case): the reason after a miss talked about boxes when a case was missing. Each round has its own reason now. Shorter step lines.
- **wordlab** (both): in round 2 the helping hand could point at a part that does not fit. It does not do that any more.
- **shootout, foodtruck, pitstop, shapes, towers**: a pair like (−4, 3) stays on one line, long lines are shorter, "colour" is "color".

## Still weak
- UNCLEAR: pit-stop-multiples, two jobs come at once (choose the tires, then set the fuel) and "the first multiple of 6 after 20" is a hard sentence. Better: tires only in round 1, fuel from round 2 on.
- UNCLEAR: mystery-machine-build-the-rule, "times" and "plus" are two dials from the first round, though rounds 1 and 2 need only one of them. Better: show the second dial from round 3 on.
- FEEL: growth-check-bar-or-rope and launch-line-ratio-pairs have openings of about 24 and 27 seconds. Is that too long to watch?
- My six MIDs are in `final/verdict-3.txt`, each with its idea: Across the Axis, Open a Case, Twos and Fives, Build the Rule, Pit Stop, Front Parts. I did not rebuild them. My task said no new features, so they are open for somebody else.

## The 5:00 PM note (things to drag that look like buttons)
I read the code for this and did not tap them. The most button-like ones in my share are the number tiles in Cold Front (round 2, the news ticker). They lie under empty places marked "number" and "sign", so I left them.

## For the lead
- `intro.mjs` stops with an error when a game has no `play` step (Bug Picnic, Shape Workshop) and says "did not finish" when the opening has not three taps (Quilt Shop). The games are fine. I used a changed copy that I did not save.
- The look that found the Quilt Shop answer: skip the opening example, wait three seconds, take a picture of the child's first turn. The robot cannot see it. No other game in my share showed its answer there.
- Not tried by me: a real phone, a real child, any sound, a screen reader.
