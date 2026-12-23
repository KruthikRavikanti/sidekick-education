// Pizza Party: Share It All. Skill 5.NF.B.3-2.
// Fractions as division: a few pizzas are shared by more (or fewer) friends.
// The known slip: giving each friend only one slice and leaving the rest on the table
Sidekick.game(Sidekick.shell({
  shell: "pizza",
  title: "Pizza Party: Share It All",
  emoji: "🍽",
  premise: "More friends than pizzas! Cut and share so everyone gets the same and nothing is left.",
  outro: "3 pizzas for 4 friends is 3/4 of a pizza each.",
  hint: "Cut every pizza into one slice for each friend. Then everyone takes a slice from each pizza.",
  tag: "remainder_only",
  rounds: [
    { share: [3, 4], trap: [4, 1] },
    { share: [2, 3], trap: [3, 1] },
    { share: [5, 4], trap: [4, 1] },
    { share: [3, 2], trap: [2, 1] },
    { alt: [{ share: [5, 6], trap: [6, 1] }, { share: [4, 3], trap: [3, 1] }, { share: [3, 8], trap: [8, 1] }, { share: [5, 2], trap: [2, 1] }, { share: [2, 5], trap: [5, 1] }] },
  ],
}));
