// Cardboard Spy: Hide and Dash. Skill 5.G.A.2-1. Across first, then up.
// The known slip: (3, 5) lands on (5, 3).
Sidekick.game(Sidekick.shell({
  shell: "boxspy",
  title: "Cardboard Spy: Hide and Dash",
  emoji: "📦",
  premise: "Agent Carton sneaks through a museum at night. Give him boxes to hide in!",
  outro: "The first number goes across, the second goes up. (3, 5) is not (5, 3)!",
  hint: "Start at 0. First walk across, then climb up.",
  tag: "swaps_across_and_up",
  night: "green",
  rounds: [
    { kind: "floor", spots: [[2, 4], [5, 1]] },
    { kind: "floor", spots: [[3, 5], [5, 3]] },
    { kind: "floor", spots: [[0, 4], [4, 0], [6, 2]] },
    { kind: "floor", spots: [[1, 6], [6, 1], [2, 0]] },
    { alt: [
      { kind: "floor", spots: [[5, 2], [0, 3], [3, 6]] },
      { kind: "floor", spots: [[4, 1], [1, 4], [6, 0]] },
      { kind: "floor", spots: [[2, 6], [0, 5], [5, 0]] },
    ] },
  ],
}));
