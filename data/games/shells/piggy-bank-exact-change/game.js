// Piggy Bank: Exact Change. Skill 2.MD.C.8-2.
// Counting a mix of coins, played by paying the exact price in a toy shop with dimes and pennies.
// Paying only with the coins already there, and never breaking a dime, is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "bank",
  title: "Piggy Bank: Exact Change",
  emoji: "🐷",
  premise: "The toy shop takes the exact price only. Your piggy bank has dimes and pennies, and the exchange window can break a dime into ten pennies.",
  outro: "A dime is worth ten pennies. When you need more pennies, break a dime. You still have the same money.",
  hint: "How many pennies does the price need? If your piggy bank has fewer, break a dime.",
  tag: "pays_without_breaking",
  rounds: [
    { have: 52, price: 37 },
    { have: 60, price: 24, hint: "There are no pennies at all. Break one dime to get ten pennies." },
    { have: 45, price: 18 },
    { have: 71, price: 36 },
    { alt: [{ have: 83, price: 47 }, { have: 64, price: 29 }, { have: 90, price: 53 }, { have: 72, price: 38 }, { have: 51, price: 26 }] },
  ],
}));
