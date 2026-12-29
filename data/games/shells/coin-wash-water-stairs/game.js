// Coin Wash: Water Stairs. Skill GA-1-MDR.6.3-2. Compare and order pennies, nickels, dimes and quarters by value.
// The known slip: comparing by the size of the coin, so a nickel beats a dime.
Sidekick.game(Sidekick.shell({
  shell: "coinwash",
  title: "Coin Wash: Water Stairs",
  emoji: "🦆",
  sky: "snow",
  premise: "Each jet shoots water as high as its coin is worth. Line them up so your bath toy can climb!",
  outro: "Penny 1, nickel 5, dime 10, quarter 25. Size does not tell you the cents.",
  hint: "Think of the cents, not the size. A tiny dime is 10 cents.",
  tag: "compares_by_coin_size",
  rounds: [
    { kind: "line", coins: ["n", "d"] },
    { kind: "line", coins: ["d", "p", "n"] },
    { kind: "line", coins: ["d", "q", "n"], down: true },
    { kind: "line", coins: ["n", "p", "q", "d"] },
    { alt: [
      { kind: "line", coins: ["q", "p", "d", "n"], down: true },
      { kind: "line", coins: ["q", "n", "p", "d"] },
      { kind: "line", coins: ["n", "d", "q", "p"], down: true }
    ] }
  ],
}));
