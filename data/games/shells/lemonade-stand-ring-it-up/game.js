// Lemonade Stand: Lemons for Every Cup. Skill 3.OA.A.3-1.
// Equal-groups problems: every cup takes the same number of lemons. The child sweeps the lemons for all the cups out of the crate, pours, and everybody tastes.
// The known slip: adding the two numbers (3 cups with 2 lemons as 5). Then the last cup is water.
Sidekick.game(Sidekick.shell({
  shell: "lemonade",
  title: "Lemonade Stand: Lemons for Every Cup",
  emoji: "🍋",
  premise: "Thirsty animals are lining up! Every cup takes the same number of lemons. Get them all.",
  outro: "So many cups, the same number in each: that is times.",
  hint: "Count the lemons once for every cup you see.",
  tag: "adds_the_two_numbers",
  rounds: [
    { order: [[3, 2]], trap: 5 },
    { order: [[4, 5]], trap: 9 },
    { order: [[6, 3]], trap: 9 },
    { order: [[5, 4]], trap: 9 },
    { alt: [{ order: [[7, 2]], trap: 9 }, { order: [[3, 6]], trap: 9 }, { order: [[8, 3]], trap: 11 }, { order: [[4, 4]], trap: 8 }, { order: [[6, 5]], trap: 11 }] },
  ],
}));
