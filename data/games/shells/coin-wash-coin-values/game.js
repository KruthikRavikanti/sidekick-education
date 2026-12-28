// Coin Wash: The Coin Scale. Skill GA-K-NR.1.4-2. A penny is 1 cent, a nickel is 5, a dime is 10.
// The known slip: every coin is one thing, so it is worth 1 cent.
Sidekick.game(Sidekick.shell({
  shell: "coinwash",
  title: "Coin Wash: The Coin Scale",
  emoji: "🪙",
  sky: "sunset",
  premise: "The old scale has one coin on it. Pile up pennies until both sides are worth the same.",
  outro: "A penny is 1 cent. A nickel is 5 cents. A dime is 10 cents.",
  hint: "Add pennies one by one. Watch the scale.",
  tag: "every_coin_is_one_cent",
  rounds: [
    { kind: "scale", coin: "n", trap: 1 },
    { kind: "scale", coin: "d", trap: 1 },
    { kind: "scale", coin: "p", trap: 2 , why: "A penny is worth just 1 penny." },
    { kind: "scale", coin: "d", back: true, trap: 4, why: "A dime is small, but it is worth 10 pennies." },
    { alt: [
      { kind: "scale", coin: "n", back: true, trap: 1 },
      { kind: "scale", coin: "d", trap: 4 },
      { kind: "scale", coin: "n", trap: 10 }
    ] }
  ],
}));
