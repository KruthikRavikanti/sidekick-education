// Cold Front: Two Questions. Skill 6.NS.C.7-4. Order and size are different questions about the same numbers.
// The known slip: a balance of -30 is more than -10 because 30 is more than 10.
Sidekick.game(Sidekick.shell({
  shell: "coldfront",
  title: "Cold Front: Two Questions",
  emoji: "❄",
  premise: "Same three numbers, two questions. Hang each tag where it belongs before the report goes out.",
  outro: "A debt of $30 is bigger than a debt of $20. A balance of −$30 is lower.",
  hint: "For order, look at who is higher up. For size, measure each bar from 0.",
  tag: "size_mistaken_for_order",
  rounds: [
    { tags: [-8, 5, -2], names: ["Frosby", "Thawley", "Mildham"] },
    { tags: [-20, -30, -10], as: "money", names: ["Rink", "Ski hire", "Café"], ask: "All three shops owe money. Highest balance? Biggest debt?", win: "−$10 is the highest balance. $30 is the biggest debt." },
    { tags: [-6, 3, -1], ask2: ["low", "near"], names: ["Chillton", "Thawley", "Mildham"] },
    { tags: [30, -45, -15], as: "money", names: ["Café", "Rink", "Ski hire"] },
    { alt: [
      { tags: [-30, -20, 10], as: "money", names: ["Rink", "Café", "Ski hire"] },
      { tags: [-4, -12, 7], names: ["Mildham", "Brrton", "Thawley"] },
      { tags: [-9, -5, -14], names: ["Chillton", "Mildham", "Brrton"] }
    ] }
  ]
}));
