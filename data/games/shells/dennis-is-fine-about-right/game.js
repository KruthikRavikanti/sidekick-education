// Dennis Is Fine: About Right? Skill 7.NS.A.3-2. Use an estimate to decide if an answer makes sense, in size and in sign.
// The mistake: times must always make more and dividing must always make less, so 9.6 ÷ 0.4 = 24 looks far too big and 19.8 × 0.3 = 59.4 looks fine.
Sidekick.game(Sidekick.shell({
  shell: "dennisisfine",
  title: "Dennis Is Fine: About Right?",
  emoji: "🎬",
  premise: "The intern orders the mattresses for Dennis. Make a rough guess first, then send the slip or shred it.",
  outro: "Dividing by less than 1 gives more. Multiplying by less than 1 gives less. A rough guess shows it.",
  hint: "Use easy numbers. How many of the small ones fit into one meter?",
  tag: "times_grows_divide_shrinks",
  rounds: [
    { job: "mats", d: 9.6, h: 0.4, slip: 24 },
    { job: "ladder", d: 14.7, h: 0.3, slip: -49 },
    { job: "part", d: 19.8, h: 0.3, slip: 59.4 },
    { job: "mats", d: 7.8, h: 0.2, slip: 3.9 },
    { alt: [
      { job: "mats", d: 8.7, h: 0.3, slip: 29 },
      { job: "mats", d: 12.4, h: 0.4, slip: 3.1 },
      { job: "mats", d: 5.4, h: 0.2, slip: 27 }
    ] }
  ],
  spares: [
    { job: "mats", d: 9.3, h: 0.3, slip: 31 },
    { job: "mats", d: 6.4, h: 0.2, slip: 3.2 },
    { job: "ladder", d: 11.2, h: 0.4, slip: -28 },
    { job: "ladder", d: 15.3, h: 0.3, slip: 51 },
    { job: "part", d: 18.5, h: 0.2, slip: 37 },
    { job: "part", d: 21.5, h: 0.4, slip: 8.6 }
  ]
}));
