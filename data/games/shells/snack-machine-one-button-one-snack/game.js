// Snack Machine: One Button, One Snack. Skill 8.F.A.1-1.
// A function gives exactly one output per input: a snack machine works when every button gives one snack, the child presses buttons to find the one wired to two snacks and snips a wire, and one machine already works even though two buttons share a snack.
// The known slip: thinking two buttons that give the same snack break the rule
Sidekick.game(Sidekick.shell({
  shell: "vending",
  title: "Snack Machine: One Button, One Snack",
  emoji: "🥨",
  premise: "Some snack machines jam. Press the buttons, find the wiring that confuses them, and snip it.",
  outro: "A function gives exactly one output for each input.",
  hint: "Press every button. Does one of them try to give two snacks? Snip one of its wires.",
  tag: "repeated_outputs_break_the_rule",
  rounds: [
    { pairs: [[0, 1], [1, 1], [2, 0], [2, 2]] },
    { pairs: [[0, 0], [0, 2], [1, 2], [2, 2], [3, 1]] },
    { pairs: [[0, 3], [1, 3], [2, 0], [3, 1]] },
    { pairs: [[0, 1], [1, 0], [1, 1], [2, 4], [2, 2], [3, 2]] },
    { alt: [{ pairs: [[0, 2], [1, 2], [1, 4], [2, 0], [3, 0], [3, 3]] }, { pairs: [[0, 0], [0, 1], [1, 3], [2, 3], [3, 2], [3, 4]] }, { pairs: [[0, 4], [1, 2], [2, 2], [2, 0], [3, 4]] }, { pairs: [[0, 1], [0, 3], [1, 1], [2, 4], [3, 4], [4, 0]] }] }
  ],
}));
