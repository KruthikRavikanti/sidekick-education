// Lemonade Stand: Ring It Up. Skill 3.OA.A.3-1.
// Equal-groups problems: an order shows several of the same thing with a price tag on each, and the child rings up the total on the till.
// The known slip: adding how many and the price together (3 cups at $2 as 5)
Sidekick.game(Sidekick.shell({
  shell: "lemonade",
  title: "Lemonade Stand: Ring It Up",
  emoji: "🥤",
  premise: "Customers are lining up! Ring up what each order costs.",
  outro: "So many, at the same price each: that is times.",
  hint: "Count the price once for every cup you see.",
  tag: "adds_the_two_numbers",
  rounds: [
    { order: [[3, 2]], trap: 5 },
    { order: [[4, 5]], trap: 9 },
    { order: [[6, 3]], trap: 9 },
    { order: [[5, 4]], trap: 9 },
    { alt: [{ order: [[7, 2]], trap: 9 }, { order: [[3, 6]], trap: 9 }, { order: [[8, 3]], trap: 11 }, { order: [[4, 4]], trap: 8 }, { order: [[6, 5]], trap: 11 }] },
  ],
}));
