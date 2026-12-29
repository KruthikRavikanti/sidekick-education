// Domino Night: Skip-Count Clatter. Skill 2.NBT.A.2-2. Skip-count by 5s, 10s and 100s, also past a hundred.
// The known slip: losing the pattern when the count crosses a hundred.
Sidekick.game(Sidekick.shell({
  shell: "domino",
  title: "Domino Night: Skip-Count Clatter",
  emoji: "🔔",
  sky: "night",
  premise: "Stand up dominoes by 5s, 10s and 100s. Push the first one and watch!",
  outro: "95, 100, 105. The count keeps its jump, even past a hundred.",
  hint: "Every jump is the same size. What is one more jump?",
  tag: "loses_pattern_at_the_hundred",
  rounds: [
    { kind: "skip", from: 85, step: 5, given: 3, place: 2 },
    { kind: "skip", from: 370, step: 10, given: 3, place: 2 },
    { kind: "skip", from: 500, step: 100, given: 2, place: 3 },
    { kind: "skip", from: 185, step: 5, given: 2, place: 3 },
    { alt: [
      { kind: "skip", from: 470, step: 10, given: 2, place: 3 },
      { kind: "skip", from: 285, step: 5, given: 2, place: 3 },
      { kind: "skip", from: 780, step: 10, given: 1, place: 4 }
    ] }
  ],
}));
