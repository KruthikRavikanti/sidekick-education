// Lemonade Stand: Two-Part Orders. Skill 3.OA.D.8-1.
// Two-step word problems: an order has two different things, each with its own price, or the customer pays with a bill and needs change.
// The known slip: doing the first step and stopping there
Sidekick.game(Sidekick.shell({
  shell: "lemonade",
  title: "Lemonade Stand: Two-Part Orders",
  emoji: "🍪",
  premise: "Now orders have two parts, and some customers need change!",
  outro: "Do one step, then the next.",
  hint: "Find what the first part costs. Then the second part. Then put them together.",
  tag: "stops_after_one_step",
  rounds: [
    { order: [[3, 2], [1, 4]], trap: 6 },
    { order: [[2, 5], [1, 3]], trap: 10 },
    { order: [[4, 3], [2, 1]], trap: 12 },
    { order: [[3, 4]], paid: 20, trap: 12 },
    { alt: [{ order: [[2, 6], [1, 5]], trap: 12 }, { order: [[4, 2]], paid: 10, trap: 8 }, { order: [[5, 3], [1, 2]], trap: 15 }, { order: [[2, 7]], paid: 20, trap: 14 }, { order: [[3, 3], [2, 4]], trap: 9 }] },
  ],
}));
