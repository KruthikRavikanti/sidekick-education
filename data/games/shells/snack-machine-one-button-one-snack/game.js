// Snack Machine: One Coin, One Snack. Skill 8.F.A.1-1.
// A function gives exactly one output per input: one coin, one snack. The child drops a coin into a slot, sees two snacks wedge in the hatch, and pulls out one plug. One machine already works even though two slots share a snack.
// The known slip: thinking two slots that give the same snack break the rule
Sidekick.game(Sidekick.shell({
  shell: "vending",
  title: "Snack Machine: One Coin, One Snack",
  emoji: "🥨",
  premise: "2:07 a.m. The snack machine jams. Feed it a coin, find the slot with two wires, and pull a plug.",
  outro: "A function gives exactly one output for each input.",
  hint: "Drop the coin into every slot. Does one give two snacks at once? Pull out one of its plugs.",
  tag: "repeated_outputs_break_the_rule",
  rounds: [
    { pairs: [[0, 1], [1, 1], [2, 0], [2, 2]] },
    { pairs: [[0, 0], [0, 2], [1, 2], [2, 2], [3, 1]] },
    { pairs: [[0, 3], [1, 3], [2, 0], [3, 1]] },
    { pairs: [[0, 1], [1, 0], [1, 1], [2, 4], [2, 2], [3, 2]] },
    { alt: [{ pairs: [[0, 2], [1, 2], [1, 4], [2, 0], [3, 0], [3, 3]] }, { pairs: [[0, 0], [0, 1], [1, 3], [2, 3], [3, 2], [3, 4]] }, { pairs: [[0, 4], [1, 2], [2, 2], [2, 0], [3, 4]] }, { pairs: [[0, 1], [0, 3], [1, 1], [2, 4], [3, 4], [4, 0]] }] }
  ],
}));
