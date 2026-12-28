# Moss, second look

- **sealshow** (great): Hop Back gave its own answer away ("hop back 2", then press twice). From round 3 on the child now puts the snack on the drum where the seal will land, and only then
  the seal hops, one counted hop at a time. A child who counts the start as a hop puts the snack one drum too high and sees "Only 1 hop to the snack". In Honk Honk the ball that gets the
  honk jumps. Posters used to hide behind the crowd: they hang in front now, so the row of number sentences can be read. Taps land on seals, drums and baskets, not beside them.
  Still weak: Number Family has a lot to drag in its last three rounds.
- **outfit** (great, the best sample space lesson I have seen; the photo shoot is the thing kids will show around): labels in the table are bigger, the how-to line of round 1 no longer skips its first
  sentence, and the rails stay away after a win (they covered the count). Still weak: the two photo rounds need many taps for 6 looks.
- **icepalace** (great): Fill the Room had cubes picked from the start, so tapping about won it. Now the child has to choose cubes or squares first. The word "squares" was cut off on its key.
  Penguins are bigger, their questions fit in two lines, and the hand comes back after a miss everywhere.
- **rooftop** (great): numbers on the rope cards are bigger and no longer run into each other, "up in the clouds" is not said any more when the ladder goes down, first how-to sentence is back.
  Still weak: small axis numbers in the tallest city, and only whole-number lengths.
- **fizzlab** (great): every round has a reason now (mice take tiny sips, the duck needs stairs). In Cut Every Part the ribbon keys are pale until every part is cut, and when the glass fogs up the duck says so.
- **podpoll** (great, dry and funny): dot plots are bigger and say what was counted, unit words are darker. Still weak: 150 What? is the closest to a quiz.
- **staircastle** (great): the crooked tower was always number four, now it moves; the hand comes back after a miss; signs such as × 3 stay signs in the lesson. Still weak: + 6 needs many taps.
- **projection** (good, strong math, very handsome): shorter questions (six of them ran over three lines), the hand comes back after a miss, small words are bigger.
  Still weak: Run the Cues is a busy screen with two rows of keys.

**For the lead** (not mine to change):
- look.js, `dressUp`: `gateN` is always 2, but some worlds have an `intro` with one sentence only. Then round 1 drops the first how-to sentence, or shows an empty sign.
  Smallest example: `intro: 'Pick your crew.'` in choreo.js. Easiest fix: count the sentences of `cfg.intro`, or give every `intro` two sentences. Worlds with one sentence:
  boxstudio capsules choreo freethrow hypeindex marblemayhem piratecrew planelab rivals splashzone streamstats tastetest trackmeet.
- check.py (full, without --quick) can report "The AudioContext was not allowed to start". It is only the browser's own notice in this machine, no game does anything about it. lesson.mjs skips it already.

**Next for me** (acorncatapult and expedition have no shell yet, I look again later): the bonus worlds nobody has on a row, from the end of the list so Otis and I do not meet:
capeshop hedgehog onetake planelab zerog goorun ghostpin splashzone goosetuba domino dewlock whaleband switchyard shadowsculpt clockwork boandflo.
