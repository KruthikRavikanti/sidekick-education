// Bo and Flo: Hop Down, Bo! Skill K.OA.A.5-2. Subtraction facts within 5.
// The known slip: counting the starting number as the first step back (5 - 2 = 4).
Sidekick.game(Sidekick.shell({
  shell: "boandflo",
  title: "Bo and Flo: Hop Down, Bo!",
  emoji: "🦭",
  sky: "sunset",
  premise: "Bo hops down the stairs and drops a ball with every hop. Put his pillow where he lands!",
  outro: "The first hop already lands one lower.",
  hint: "Do not count the step he stands on. Count the hops.",
  tag: "counts_the_start",
  rounds: [
    { hop: [5, 2], trap: 4 },
    { hop: [4, 1], trap: 4 },
    { hop: [3, 3], trap: 1, hint: "Three hops from step 3. Is there a step left?" },
    { hop: [5, 4], trap: 2 },
    { alt: [{ hop: [5, 2], pal: [4, 3], trap: [4, 2] }, { hop: [5, 1], pal: [4, 2], trap: [5, 3] }, { hop: [5, 3], pal: [2, 1], trap: [3, 2] }] },
  ],
}));
