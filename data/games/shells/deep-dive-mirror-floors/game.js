// Deep Dive: Mirror Floors. Skill 6.NS.C.6-1. The opposite of a number is its mirror image over 0, and two flips bring it home.
// The known slip: thinking that -(-3) is -3.
Sidekick.game(Sidekick.shell({
  shell: "deepdive",
  title: "Deep Dive: Mirror Floors",
  emoji: "🌊",
  premise: "The sea is a mirror. Every minus sign flips the pod over it. Light the floor where it lands.",
  outro: "One minus flips a number over 0. Two minuses bring it back.",
  hint: "Count the minus signs. Flip the pod over the water once for each.",
  tag: "double_minus_stays_minus",
  rounds: [
    { flip: 4, minus: 1, trap: 4 },
    { flip: 3, minus: 2, trap: -3 },
    { flip: 0, minus: 1, trap: -1 },
    { flip: 2, minus: 3, trap: 2 },
    { alt: [
      { flip: 5, minus: 2, trap: -5 },
      { flip: -6, minus: 1, trap: -6 },
      { flip: 2.5, minus: 2, trap: -2.5 }
    ] }
  ]
}));
