// Quackworks: Every Zero Counts. Skill 5.NBT.A.2-1. The zeros in products like 60 × 100 = 6,000.
// The mistake: only the zeros of the 100 are written (60 × 100 = 600), the zero that the 60 has itself is forgotten.
Sidekick.game(Sidekick.shell({
  shell: "quackworks",
  title: "Quackworks: Every Zero Counts",
  emoji: "🦆",
  premise: "So many ducks are coming! Every puff of the pump writes one more zero on the Emperor's pool.",
  outro: "60 is 6 × 10 already. Its own zero counts, and then the zeros of the 100.",
  hint: "Look at both numbers. Which zeros are there before you multiply?",
  tag: "only_the_zeros_of_the_power",
  rounds: [
    { job: "pool", of: [60, 100] },
    { job: "pool", of: [470, 100] },
    { job: "pool", of: [50, 10, 100] },
    { job: "pool", of: [600, 1000] },
    { alt: [
      { job: "pool", of: [80, 1000] },
      { job: "pool", of: [700, 100] },
      { job: "pool", of: [320, 1000] }
    ] }
  ],
  spares: [
    { job: "pool", of: [30, 100] },
    { job: "pool", of: [250, 10] },
    { job: "pool", of: [400, 1000] },
    { job: "pool", of: [40, 10, 10] },
    { job: "pool", of: [200, 10, 100] }
  ]
}));
