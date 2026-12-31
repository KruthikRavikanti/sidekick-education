// Lights Out Lane: Milk Round. Skill 3.NF.A.1-3. The whole is every part, each counted once.
// The known slip: the colored parts are counted twice, so 3 of 4 becomes 3/7.
Sidekick.game(Sidekick.shell({
  shell: "lightsoutlane", night: "plum",
  title: "Lights Out Lane: Milk Round",
  emoji: "🐌",
  premise: "The snail brings a late snack. Cookies for the rooms that are awake, milk for every room!",
  outro: "The bottom number counts every part of the whole once. The colored parts are parts too.",
  hint: "Point at every room one time. That many milks go below.",
  tag: "colored_parts_counted_twice",
  rounds: [
    { house: [4, 3] },
    { house: [5, 2] },
    { house: [6, 5], next: [4, 1], hint: "Only the red house is the whole. Leave the blue one out." },
    { house: [4, 1], next: [3, 3], both: true, hint: "The whole is both houses now. Count all the rooms." },
    { alt: [{ house: [5, 3], next: [6, 4] }, { house: [6, 1], next: [3, 2] }, { house: [5, 3], next: [3, 2], both: true }] },
  ],
  spares: [{ house: [3, 1] }, { house: [9, 4] }, { house: [8, 3] }, { house: [5, 4], next: [2, 1] }, { house: [5, 1], next: [4, 3] }, { house: [3, 2], next: [5, 4] }, { house: [6, 2], next: [4, 1], both: true }],
}));
