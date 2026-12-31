// Mouse Moon: Whole Cheese, Please. Skill 3.NF.A.3-3. A whole number as a fraction: 3 = 3/1 = 6/2 = 9/3, and 4/4 = 1.
// The known slip: 3 written as 3/3, which is one cheese in 3 slices.
Sidekick.game(Sidekick.shell({
  shell: "mousemoon", sky: "deep",
  title: "Mouse Moon: Whole Cheese, Please",
  emoji: "🧀",
  premise: "The moon is made of cheese! Every mouse wants a WHOLE one. Cut it, or do not cut it.",
  outro: "3 whole cheeses are {3/1}, or {6/2}, or {9/3}. But {3/3} is only one.",
  hint: "Look at one plate. How many pieces make a whole cheese?",
  tag: "three_as_three_thirds",
  rounds: [
    { feed: 3 },
    { feed: 2, cut: 4 },
    { feed: 1, cut: 6 },
    { feed: 5 },
    { alt: [{ feed: 4, cut: 3 }, { feed: 3, cut: 4 }, { feed: 2, cut: 6 }] },
  ],
  spares: [{ feed: 4, cut: 2 }, { feed: 3, cut: 3 }, { feed: 1, cut: 8 }, { feed: 2, cut: 5 }],
}));
