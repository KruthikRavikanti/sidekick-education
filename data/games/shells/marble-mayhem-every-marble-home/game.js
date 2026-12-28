// Marble Mayhem: Every Marble Home. Skill 6.EE.C.9-2. An equation relates two variables, and it works for every pair.
// The known slip: a rule for one variable or one pair, such as p = h + 8, that suits the first pair only.
Sidekick.game(Sidekick.shell({
  shell: "marblemayhem",
  title: "Marble Mayhem: Every Marble Home",
  emoji: "🔮",
  premise: "A marble run on the garage wall. Hang the gates, let go, and watch the numbers change.",
  outro: "One equation tells the whole story: put in any x and out comes its y.",
  hint: "When x goes up by 1, how much does y go up? That is the × gate.",
  tag: "rule_fits_first_pair_only",
  rounds: [
    { run: "home", x: "h", y: "p", from: [1, 2, 3], m: 9, slots: 1, gates: ["+8", "×9", "+9"], trap: ["+8"], ask: "You earn $9 an hour. Build p from h for every marble.", hint: "1 hour is $9. 2 hours are $18. What gate does that?" },
    { run: "home", x: "b", y: "c", from: [2, 3, 5], m: 4, slots: 1, gates: ["×6", "+6", "×4", "+4"], trap: ["+6"], ask: "Each book costs $4. Build the cost c from b books.", hint: "2 books cost $8, but 3 books cost $12. Adding 6 works only once." },
    { run: "home", x: "x", y: "y", from: [1, 2, 4], m: 2, b: 3, gates: ["×5", "+3", "×2", "+4"], trap: ["×5"], ask: "A pet taxi costs $3, plus $2 a mile. Build y for x miles.", hint: "x goes up by 1 and y goes up by 2. Then check what is still missing." },
    { run: "home", x: "t", y: "c", from: [0, 1, 3], m: 2, b: 6, gates: ["+6", "×2", "×8", "+2"], trap: ["+6"], ask: "A pizza is $6, plus $2 for each topping t. Build the cost c.", hint: "With 0 toppings it is $6. Each topping adds $2." },
    { alt: [
      { run: "home", x: "x", y: "y", from: [1, 2, 5], m: 3, b: 1, gates: ["+3", "×4", "+1", "×3"], trap: ["+3"], ask: "Smoothies are $3 each, plus $1 for one bag. Build y for x smoothies." },
      { run: "home", x: "x", y: "y", from: [1, 2, 4], m: 5, b: -2, gates: ["×3", "−2", "+2", "×5"], trap: ["×3"], ask: "Tickets are $5 each and you have a $2 coupon. Build y for x tickets." },
      { run: "home", x: "x", y: "y", from: [2, 3, 5], m: 4, b: -3, gates: ["+3", "×4", "−3", "×2"], trap: ["+3"], ask: "Tacos are $4 each and you have a $3 coupon. Build y for x tacos." }] }
  ],
}));
