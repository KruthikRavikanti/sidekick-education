// Piggy Bank: Exact Change. Skill 2.MD.C.8-2.
// Counting a mix of coins, played by feeding a hungry cash register the exact price in dimes and pennies.
// Paying only with the coins already there, and never breaking a dime, is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "bank",
  title: "Piggy Bank: Exact Change",
  emoji: "🐷",
  premise: "Ka-Ching the cash register eats exact prices only. Too few pennies? Crack a dime with the hammer!",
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
