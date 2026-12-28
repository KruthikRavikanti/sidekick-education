# Ezra, second look

- **slimelab** (great): the drawing carries the math in all three jobs. Fixed: Blurp no longer hides behind the number sentence when two friends share; the 1/2 on the tub stays readable when cut lines
  run through it; Drop by Drop now says in the example and in the lesson what a drop is worth and why 0.6 is 6 drops and not 60; a big happy Blurp no longer sits on the pouch sign.
  Still weak: in Tiny Cups a child can press Smaller until the pour works. The pour that runs out (or that Blurp drinks) is what teaches then.
- **goatclimb** (great): a miss used to show the answer (the apple or the hut popped up on the right ledge). Now somebody else lives there: a butterfly, or an owl, "That was 2 hops, not 3."
  Every ask has a reason (the apple, home, the baby goat). A tap has to land on the goat or on a ledge; the sky does nothing. The flag game says "flag up" and "flag down". Flags and signs no longer cover goats.
  The how-to line was missing from the top sign in round 1 of all five games (its opening did not start with "Pick"); it is there now. Home is a real hut behind the goat when the answer is right.
  Still weak: with 14 ledges the ledge numbers are small on a phone (about 3.7 units).
- **coastergraph** (great): real little simulations, and Doug is very funny. Fixed: the last round has a story in every ask now (it was twice the same bare line); the small words on the axes and the
  station are bigger. Still weak: Sketch the Story opens with 8 columns to fill, a child who draws slowly may lift the finger halfway.
- **crystalcave** (great): the shard key says how big one shard is as soon as the wheel fits (1/6, 1/12); the sum stays in one piece in the question; the lessons for copies and carts start from "cut 1 whole
  into 4 equal shards". One trap was not the real slip (4 1/2 - 2 5/6): it is 2 2/6 now, the small part taken from the big part. Still weak: One Cut Fits Both can be won by pressing + until the cuts fit.
- **laserharp** (great): the words in the picture (rail, string, straight, square, yours, the big one) were too small and too pale. "Watch one first" and the lesson say the numbers and what supplementary,
  complementary and vertical mean. Still weak: Parallel Rails with ready glass is 2 pieces and 8 corners, so a lucky drop can win one round.
- **wizardkitchen** (great): sacks no longer hide behind the number sign when the lift lands. Taps on the bars, and sacks that go back to the shelf, are right even when somebody plays very fast.
  Still weak: the unit words on the scroll and on the sacks are small (about 3 units).
- **ferriswheel** (great): five questions ran over three lines, now two. Only the train itself sends the train (it was the whole platform). The lesson writes 7 × 6 again, not "7 times 6": that was for the
  voice, which is gone. Still weak: on nine wheels the riders are tiny; the number train is what a child reads there.
- **glitchhunt** (great): a reason in the questions ("Something hides in the static", "A tip came in"), and a win says whether the number is a solution. Still weak: Twins or Fake has a lot on one screen.
- **shapesafari** (great): the tortoise was cut off at the right edge of the stage, she fits now. The lesson says that a square has 4 equal sides AND 4 square corners. Still weak: in Whose Net the rangers shout
  "Mine!" while the child drags, so a patient child can move monkeys until the right one shouts.

**Next for me** (Otis comes from the front of the bonus list, Moss from the end, I take the middle, so we do not meet): crankorgan snowglobe marblemayhem marblemill stopmotion teachbobo.

## For the lead (shared files, I did not touch them)
- `sp.moveTo(x, y, { jump: true })` does not jump for anything that can be tapped: `.lk .sk-tap{transition:left .32s ...}` in look.js wins over `.sk-sprite.sk-nomove{transition:none}` in kit.css. So the hidden
  button of `K.flock` and the like glides for .32 s. A child does not notice, but the robot misses when it taps fast (I saw it in Zap It Small, Recipe Scroll and Tip the Carts and worked around it there).
  Smallest fix: `.lk .sk-tap.sk-nomove{transition:none}` in look.js.
- The note under the big button (`.sk-back`) is a flex row and `feedback()` puts rich text right into it, so the blank next to a fraction disappears: "4 1/6.6 shards made a new whole". Smallest fix:
  one `<span>` around the text. Crystal Cave has no-break blanks as a workaround; other fraction worlds will still show it.
- `check.py --look` says FIX when the only message is Chrome's note about sound before the first tap ("The AudioContext was not allowed to start"). lesson.mjs already skips that one, play.mjs does not.
- look.js knows the opening step only when `intro` starts with the word "Pick". Goat Climb said "Dress up your goat" and kept that on the sign during round 1. Fixed there. `cfg.intro` could be counted instead.
