// Seal Show: Hop Back. Skill K.OA.A.5-2. Take away within 5.
// The known slip: counting the start as the first hop, so 5 - 2 ends on 4.
Sidekick.game(Sidekick.shell({
  shell: "sealshow",
  title: "Seal Show: Hop Back",
  emoji: "🥁",
  premise: "A seal sits high up on a drum. Hop it back down. Then guess where it will land!",
  outro: "The first hop already takes one away.",
  hint: "Do not count the drum you start on. Count the hops.",
  tag: "counts_the_start_as_a_hop",
  tent: "ice",
  rounds: [
    { back: [4, 2], trap: 3 },
    { back: [5, 2], trap: 4 },
    { back: [4, 3], guess: true, trap: 2, teach: 1 },
    { back: [5, 5], guess: true, trap: 1 },
    { alt: [
      { back: [5, 3], guess: true, trap: 3 },
      { back: [3, 2], guess: true, trap: 2 },
      { back: [5, 4], guess: true, trap: 2 }
    ] }
  ],
}));
