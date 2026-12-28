// Marble Mayhem: Roll It Back. Skill 7.EE.B.4-1. Solve a two-step equation by undoing the last step first.
// The known slip: undoing the steps in the wrong order.
Sidekick.game(Sidekick.shell({
  shell: "marblemayhem",
  title: "Marble Mayhem: Roll It Back",
  emoji: "🧲",
  premise: "A marble went through two gates and came out as 20. Roll it back to see what it was.",
  outro: "Undo the last step first. Then put x back in to check.",
  hint: "Which gate did the marble meet last? Undo that one first.",
  tag: "undoes_in_wrong_order",
  rounds: [
    { run: "back", eq: "3x + 5 = 20", machine: ["×3", "+5"], out: 20, gates: ["÷3", "+5", "−5"], fix: ["−5", "÷3"], trap: ["÷3", "−5"], ask: "3 tacos and a $5 drink cost $20: 3x + 5 = 20. Roll it back.", hint: "The + 5 came last. Take it away first." },
    { run: "back", eq: "2x + 4 = 18", machine: ["×2", "+4"], out: 18, gates: ["÷2", "−4", "+4", "×2"], fix: ["−4", "÷2"], trap: ["÷2", "−4"], ask: "2 tickets and a $4 popcorn cost $18: 2x + 4 = 18. Roll it back." },
    { run: "back", eq: "4(x − 2) = 28", machine: ["−2", "×4"], out: 28, gates: ["+2", "÷4", "−2", "×4"], fix: ["÷4", "+2"], trap: ["+2", "÷4"], ask: "4 shirts, each $2 off, cost $28: 4(x − 2) = 28. Roll it back.", hint: "Here × 4 came last, because x − 2 was in the box." },
    { run: "back", eq: "5x − 3 = 32", machine: ["×5", "−3"], out: 32, gates: ["÷5", "−3", "+3", "×5"], fix: ["+3", "÷5"], trap: ["÷5", "+3"], ask: "5 games minus a $3 coupon cost $32: 5x − 3 = 32. Roll it back.", hint: "The undo of − 3 is + 3." },
    { alt: [
      { run: "back", eq: "3(x + 4) = 27", machine: ["+4", "×3"], out: 27, gates: ["−4", "÷3", "+4", "×3"], fix: ["÷3", "−4"], trap: ["−4", "÷3"], ask: "3 burgers, each with a $4 side, cost $27: 3(x + 4) = 27. Roll it back." },
      { run: "back", eq: "4x − 6 = 22", machine: ["×4", "−6"], out: 22, gates: ["÷4", "−6", "+6", "×4"], fix: ["+6", "÷4"], trap: ["÷4", "+6"], ask: "4 posters minus a $6 coupon cost $22: 4x − 6 = 22. Roll it back." },
      { run: "back", eq: "x ÷ 2 + 3 = 8", machine: ["÷2", "+3"], out: 8, max: 15, gates: ["×2", "+3", "−3", "÷2"], fix: ["−3", "×2"], trap: ["×2", "−3"], ask: "Half a pizza and a $3 drink cost $8: x ÷ 2 + 3 = 8. Roll it back." }] }
  ],
}));
