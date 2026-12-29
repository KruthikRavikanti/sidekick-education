// Pizza Party: One Slice Each. Skill 5.NF.B.7-2.
// Dividing a whole number by a unit fraction: pizzas are cut into equal slices and each friend gets one.
// The known slip: counting the slices in one pizza only
Sidekick.game(Sidekick.shell({
  shell: "pizza",
  title: "Pizza Party: One Slice Each",
  emoji: "🧀",
  premise: "The pizzas are cut. Everyone gets one slice. How many friends can come?",
  outro: "3 pizzas cut in fourths is 12 slices: 3 ÷ 1/4 = 12.",
  hint: "How many slices in one pizza? How many in all of them?",
  tag: "divides_by_the_bottom_number",
  rounds: [
    { feed: [2, 3], trap: 3 },
    { feed: [3, 4], trap: 4 },
    { feed: [4, 2], trap: 2 },
    { feed: [2, 6], trap: 6 },
    { alt: [{ feed: [3, 5], trap: 5 }, { feed: [4, 4], trap: 4 }, { feed: [5, 3], trap: 3 }, { feed: [2, 8], trap: 8 }, { feed: [4, 3], trap: 7 }] },
  ],
}));
