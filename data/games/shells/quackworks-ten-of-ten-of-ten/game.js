// Quackworks: Ten of Ten of Ten. Skill 5.NBT.A.2-3. Whole-number exponents for powers of 10: 10³ is 10 × 10 × 10.
// The mistake: the exponent is taken as a number to multiply by (10³ = 30, 6 × 10² = 120). Here that is three pots side by side instead of one pouring into the next.
Sidekick.game(Sidekick.shell({
  shell: "quackworks",
  title: "Quackworks: Ten of Ten of Ten",
  emoji: "🦆",
  premise: "The Emperor bathes in rubber ducks, and only in 10³ of them. Hang the pots and find a tub that fits!",
  outro: "10³ means 10 × 10 × 10. The small number counts the tens.",
  hint: "One pot must pour into the next one. Then its ducks get ten times as many again.",
  tag: "exponent_times_ten",
  rounds: [
    { job: "pipes", p: 3 },
    { job: "pipes", p: 2 },
    { job: "pipes", p: 4, bad: true },
    { job: "pipes", a: 6, p: 2 },
    { alt: [
      { job: "pipes", a: 4, p: 3 },
      { job: "pipes", a: 7, p: 2 },
      { job: "pipes", a: 2, p: 4 }
    ] }
  ],
  spares: [
    { job: "pipes", p: 4 },
    { job: "pipes", p: 3, bad: true },
    { job: "pipes", p: 2, bad: true },
    { job: "pipes", a: 3, p: 2 },
    { job: "pipes", a: 5, p: 3 },
    { job: "pipes", a: 9, p: 2 }
  ]
}));
