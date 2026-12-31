// Beeping Kangaroo: The Lost Numbers. Skill 2.MD.B.6-1. Whole numbers on a number line with equal spaces, also when one space is 2, 5 or 10.
// The mistake: every mark is one more, whatever the numbers on the line say. Between 20 and 40 the marks are called 21, 22, 23.
Sidekick.game(Sidekick.shell({
  shell: "beeproo", sky: "evening",
  title: "Beeping Kangaroo: The Lost Numbers",
  emoji: "🚏",
  premise: "The wind blew the numbers off the bus stops. Find out which one is which!",
  outro: "All the spaces are the same size. Two numbers on the line tell you how big.",
  hint: "Look at two numbers on the road. How many hops are between them?",
  tag: "every_mark_is_one_more",
  rounds: [
    { kind: "sign", step: 5, every: 5, at: 20 },
    { kind: "stop", step: 5, every: 10, at: 25 },
    { kind: "sign", step: 5, every: 20, at: 35 },
    { kind: "stop", start: 40, step: 5, every: 10, at: 65 },
    { alt: [
      { kind: "sign", step: 10, every: 50, at: 70 },
      { kind: "sign", start: 30, step: 5, every: 20, at: 65 },
      { kind: "sign", step: 10, every: 60, at: 40 }
    ] }
  ],
  spares: [
    { kind: "sign", step: 10, every: 10, at: 40 },
    { kind: "sign", start: 20, step: 2, every: 10, at: 36 },
    { kind: "sign", step: 2, every: 10, at: 18 },
    { kind: "sign", step: 5, every: 20, at: 15 },
    { kind: "sign", step: 5, every: 30, at: 50 },
    { kind: "sign", step: 10, every: 50, at: 80 },
    { kind: "stop", step: 5, every: 10, at: 35 },
    { kind: "stop", step: 5, every: 10, at: 15 },
    { kind: "stop", step: 2, every: 10, at: 14 }
  ]
}));
