// Pearl Divers: Two Towers. Skill K.CC.C.7-2. Compare two numbers by making the amounts.
// The known slip: a guess, because the numeral does not mean an amount yet.
Sidekick.game(Sidekick.shell({
  shell: "pearldive",
  title: "Pearl Divers: Two Towers",
  emoji: "🏰",
  premise: "Two numbers, two glass towers. Fill each with that many pearls, then crown the greater one!",
  outro: "Now you can see how much a number is.",
  hint: "Drop pearls and count. Stop at the number on the tower.",
  tag: "numeral_without_amount",
  sea: "lagoon",
  rounds: [
    { show: [5, 2], want: "greater", trap: [2, 2] },
    { show: [5, 8], want: "greater", trap: [5, 5] },
    { show: [3, 10], want: "less", trap: [3, 3] },
    { show: [7, 6], want: "greater", trap: [6, 6] },
    { alt: [
      { show: [9, 7], want: "greater", trap: [7, 7] },
      { show: [6, 9], want: "greater", trap: [6, 6] },
      { show: [8, 9], want: "less", trap: [8, 8] }
    ] }
  ],
}));
