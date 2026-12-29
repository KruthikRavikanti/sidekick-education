// Coin Wash: Who Is Under the Mud? Skill GA-K-NR.1.4-1. Tell pennies, nickels and dimes apart by how they look.
// The known slip: calling the big silver nickel a dime, or the tiny dime a nickel.
Sidekick.game(Sidekick.shell({
  shell: "coinwash",
  title: "Coin Wash: Who Is Under the Mud?",
  emoji: "🫧",
  sky: "morning",
  premise: "Raccoon's wash is full of muddy coins. Rub off the mud and see who is hiding!",
  outro: "Pennies are brown. Dimes are silver and tiny. Nickels are silver and wide.",
  hint: "Look at the color first. Then look at the size.",
  tag: "mixes_up_nickel_and_dime",
  rounds: [
    { kind: "find", want: "p", pile: ["d", "p", "n", "p"], trap: "n", why: "That one is silver. A penny is brown." },
    { kind: "find", want: "d", pile: ["n", "d", "p", "p", "n", "d"], trap: "n" },
    { kind: "find", want: "n", pile: ["d", "p", "n", "n", "d"], flip: [2], trap: "d" },
    { kind: "find", want: "d", pile: ["p", "n", "d", "d", "n", "p"], flip: [2, 4], trap: "n" },
    { alt: [
      { kind: "find", want: "n", pile: ["d", "n", "p", "d", "n", "p"], flip: [1, 3], trap: "d" },
      { kind: "find", want: "d", pile: ["n", "p", "d", "n", "d", "p"], flip: [0, 4], trap: "n" },
      { kind: "find", want: "n", pile: ["p", "d", "d", "n", "p", "n"], flip: [2, 5], trap: "d" }
    ] }
  ],
}));
