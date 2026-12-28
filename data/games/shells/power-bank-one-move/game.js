// Power Bank: One Move. Skill 7.EE.A.2-1. p + 0.05p and 1.05p are the same length for every p.
// The known slip: picking 0.05p, or seeing the two forms as different.
Sidekick.game(Sidekick.shell({
  shell: "powerbank",
  title: "Power Bank: One Move",
  emoji: "⚡",
  premise: "Two pieces or one battery? Fuse the price and its boost, then test it on any price you like.",
  outro: "1.05p means all of p and 5% more. 0.8p means 20% is gone.",
  hint: "All of p is 1.00p. Now add the boost, or take the cut away.",
  tag: "boost_without_the_whole",
  rounds: [
    { plus: 5, trap: 5, ask: "A price p goes up 5%. Make p + 0.05p in one battery." },
    { minus: 20, trap: 20, ask: "20% off a price p. Make p − 0.2p in one battery." },
    { plus: 12, split: true, trap: 112, max: 130, ask: "The bill is 1.12p. How big is the boost on top of p?", win: "1.12p = p + 0.12p. The form tells you: 12% more." },
    { minus: 30, split: true, trap: 70, ask: "The sale price is 0.7p. How much of p was cut?", win: "0.7p = p − 0.3p. 0.7p means 30% off." },
    { alt: [{ plus: 50, trap: 50, ask: "A price p goes up 50%. Make it in one battery." }, { minus: 35, trap: 35, ask: "35% off a price p. Make it in one battery." }, { plus: 8, trap: 8, ask: "A bill p plus 8% tax. Make it in one battery." }] },
  ],
}));
