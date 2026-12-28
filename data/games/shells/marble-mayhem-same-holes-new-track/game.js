// Marble Mayhem: Same Holes, New Track. Skill 6.EE.A.3-1. The distributive property: 3(x + 2) = 3x + 6.
// The known slip: multiplying only the first term, 3x + 2.
Sidekick.game(Sidekick.shell({
  shell: "marblemayhem",
  title: "Marble Mayhem: Same Holes, New Track",
  emoji: "🧰",
  premise: "The old track adds first, then multiplies. Build a new one that multiplies first and lands the same.",
  outro: "The number outside multiplies every part inside: 3(x + 2) = 3x + 6.",
  hint: "Everything in the bracket comes that many times, the number too.",
  tag: "distributes_to_first_term_only",
  rounds: [
    { run: "home", from: [1, 2, 4], m: 3, b: 6, old: ["+2", "×3"], order: ["×", "+"], gates: ["+2", "×3", "+6", "×2"], trap: ["×3", "+2"], ask: "3 bags, each with x plums and 2 figs: 3(x + 2). Now multiply first.", hint: "3 bags with 2 figs each. How many figs are there in all?" },
    { run: "home", from: [0, 2, 4], m: 2, b: 10, old: ["+5", "×2"], order: ["×", "+"], gates: ["×2", "+5", "×5", "+10"], trap: ["×2", "+5"], ask: "2 boats, each with x kids and 5 ducks: 2(x + 5). Now multiply first.", hint: "2 boats with 5 ducks each. How many ducks?" },
    { run: "home", from: [1, 3, 5], m: 4, b: -4, old: ["−1", "×4"], order: ["×", "+"], gates: ["−1", "×4", "−4", "+4"], trap: ["×4", "−1"], ask: "4 tickets, each $1 off: 4(x − 1). Now multiply first.", hint: "$1 off, 4 times. How much is that in all?" },
    { run: "home", from: [0, 2, 4], m: 2, b: 6, old: ["×2", "+6"], order: ["+", "×"], gates: ["+6", "×2", "+3", "×6"], trap: ["+6", "×2"], ask: "Now the other way. 2x + 6 is two equal parts. Add first, then double.", hint: "Half of 6 goes in each part." },
    { alt: [
      { run: "home", from: [0, 1, 3], m: 5, b: 10, old: ["+2", "×5"], order: ["×", "+"], gates: ["+10", "×2", "+2", "×5"], trap: ["×5", "+2"], ask: "5 lunch boxes, each with x grapes and 2 rolls: 5(x + 2). Now multiply first." },
      { run: "home", from: [0, 2, 5], m: 3, b: 12, old: ["+4", "×3"], order: ["×", "+"], gates: ["+4", "×3", "×4", "+12"], trap: ["×3", "+4"], ask: "3 vans, each with x drums and 4 flutes: 3(x + 4). Now multiply first." },
      { run: "home", from: [1, 2, 4], m: 4, b: 12, old: ["+3", "×4"], order: ["×", "+"], gates: ["×4", "+7", "+3", "+12"], trap: ["×4", "+3"], ask: "4 rooms, each with x beds and 3 lamps: 4(x + 3). Now multiply first." }] }
  ],
}));
