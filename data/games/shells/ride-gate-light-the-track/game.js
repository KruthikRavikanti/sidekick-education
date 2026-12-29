// Ride Gate: Light the Track. Skill 6.EE.B.8-3. Graph an inequality: border, open or filled ring, direction.
// The known slip: a filled ring for x > 3. Then rider 3 is on the ride, and knows it is not right.
Sidekick.game(Sidekick.shell({
  shell: "ridegate",
  title: "Ride Gate: Light the Track",
  emoji: "💡",
  time: "noon",
  premise: "The rule hangs over the gate. Light up exactly the piece of track where it is true.",
  outro: "A filled ring lets the number in, an open ring does not. The light shows all the others.",
  hint: "Put the border number itself into the rule. Is it true?",
  tag: "filled_ring_for_strict",
  rounds: [
    { track: "x > 3", slip: "x > 4", hands: ["post"], tag: "starts_one_too_far", hint: "Is 4 more than 3? Yes. So rider 4 needs light too." },
    { track: "x ≤ −1", slip: "x < −1", hands: ["post", "ring"], hint: "The line under the sign means or equal. So does −1 itself get in?" },
    { track: "x < 2", slip: "x > 2", say: "New: now you can turn the light too!", hint: "Which numbers are less than 2? Look left, past zero too.", why: "Try 5. Is 5 < 2? No. Light the side where the numbers are smaller." },
    { track: "−3 ≤ x", slip: "x ≤ −3", ask: "This one is written backwards. Light −3\u00a0≤\u00a0x.", hint: "Read it from x: x is −3 or more.", why: "Read it from x. −3 is the smaller one, so x is bigger.", win: "−3 ≤ x is the same as x ≥ −3. Filled ring, light to the right." },
    { alt: [
      { track: "x ≥ −4", slip: "x > −4" },
      { track: "x < 0", slip: "x ≤ 0", start: 3 },
      { track: "5 > x", slip: "x > 5", ask: "Written backwards. Light 5\u00a0>\u00a0x." }
    ] }
  ],
}));
