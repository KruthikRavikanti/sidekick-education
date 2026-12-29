// Pizza Party: How Many Pizzas?. Skill 4.NF.B.4-3.
// Multiplying a fraction by a whole number in a story: each friend eats the same fraction of a pizza and the child orders just enough whole pizzas.
// The known slip: ordering one pizza for every friend
Sidekick.game(Sidekick.shell({
  shell: "pizza",
  title: "Pizza Party: How Many Pizzas?",
  emoji: "🍅",
  premise: "Every friend eats the same part of a pizza. Order just enough!",
  outro: "6 friends times 2/3 is 12 thirds: 4 pizzas.",
  hint: "Count the slices everyone needs in all. How many slices are in one pizza?",
  tag: "one_whole_pizza_each",
  rounds: [
    { eat: [6, 2, 3], trap: 6 },
    { eat: [4, 3, 4], trap: 4 },
    { eat: [8, 1, 2], trap: 8 },
    { eat: [6, 5, 6], trap: 6 },
    { alt: [{ eat: [9, 2, 3], trap: 9 }, { eat: [8, 3, 4], trap: 8 }, { eat: [10, 1, 2], trap: 10 }, { eat: [6, 1, 3], trap: 6 }, { eat: [8, 5, 8], trap: 8 }] },
  ],
}));
