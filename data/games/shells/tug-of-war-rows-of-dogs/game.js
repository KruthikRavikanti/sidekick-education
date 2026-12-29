// Tug of War: Rows of Dogs. Skill GA-3-PAR.3.4-1. Are two expressions equal, such as 4 x 3 = 6 + 6?
// The known slip: = means "write the answer", so 4 x 3 = 6 + ? gets a 12.
Sidekick.game(Sidekick.shell({
  shell: "tugwar",
  title: "Tug of War: Rows of Dogs",
  emoji: "🐶",
  sky: "night",
  premise: "Night race! Rows of dogs against rows of dogs. They line up, they pull, and somebody may get wet.",
  outro: "4 × 3 = 6 + 6 is true. Two ways to say the same amount.",
  hint: "Work out one whole side first. The other whole side must be the same.",
  tag: "equals_means_write_the_answer",
  rounds: [
    { kind: "grow", eq: "4 × 3 = 6 + ?", trap: 12, ask: "4 rows of 3 pull on the left. How long must Noodle be?" },
    { kind: "judge", ropes: ["4 × 3 = 6 + 6", "5 × 2 = 10 + 2", "8 + 8 = 4 × 4"], trap: [1], ask: "Butterflies nap on still ropes. Which ones are true?" },
    { kind: "pack", eq: "? × 5 = 10 + 5", trap: 2, ask: "A 10 and a 5 pull on the right. How many dogs of 5?" },
    { kind: "grow", eq: "5 × 4 = 10 + ?", trap: 20, ask: "5 rows of 4 on the left. The 10 needs Noodle!" },
    { alt: [
      { kind: "judge", hide: true, ropes: ["3 × 6 = 9 + 9", "4 × 5 = 20 + 4", "7 + 7 = 2 × 7"], trap: [1], ask: "The dogs hide. Read the signs! Which ones are true?" },
      { kind: "judge", hide: true, ropes: ["3 × 5 = 15 + 5", "2 × 9 = 3 × 6", "12 = 4 × 3"], trap: [0], ask: "The dogs hide. Read the signs! Which ones are true?" },
      { kind: "judge", hide: true, ropes: ["6 + 6 + 6 = 2 × 9", "4 × 4 = 16 + 4", "5 × 3 = 3 × 5"], trap: [1], ask: "The dogs hide. Read the signs! Which ones are true?" }
    ] }
  ],
}));
