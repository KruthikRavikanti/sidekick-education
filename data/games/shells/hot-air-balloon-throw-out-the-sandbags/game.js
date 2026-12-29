// Hot Air Balloon: Throw Out the Sandbags. Skill 7.NS.A.1-3.
// Subtracting a negative as throwing sandbags out of a balloon: little balloons (+1) and sandbags (−1) hang on the basket, minus means take off, and the child heaves the bags over the side and rises one door for each.
// The known slip: going down for every minus sign, so 2 − (−4) ends at −2
Sidekick.game(Sidekick.shell({
  shell: "balloon",
  title: "Hot Air Balloon: Throw Out the Sandbags",
  emoji: "🎈",
  premise: "Every door in this canyon has a number. Minus means take something off. What happens when you throw out a sandbag?",
  outro: "Taking away a negative is the same as adding. Throw out weight and you rise.",
  hint: "Minus means take off. Little balloons, or sandbags? Which way do you go?",
  tag: "changes_only_one_sign",
  rounds: [
    { heat: 6, bags: 4, op: "−", n: -4, trap: -2 },
    { heat: 3, bags: 5, op: "−", n: -3, trap: -5 },
    { heat: 5, bags: 2, op: "−", n: 5, trap: 2 },
    { heat: 1, bags: 6, op: "−", n: -4, trap: -9 },
    { alt: [{ heat: 2, bags: 7, op: "−", n: -5, trap: -10 }, { heat: 4, bags: 3, op: "−", n: -3, trap: -2 }, { heat: 0, bags: 4, op: "−", n: -2, trap: -6 }, { heat: 7, bags: 5, op: "−", n: -5, trap: -3 }] }
  ],
}));
