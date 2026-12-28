// Melon Ninja: Fair Shares. Skill 1.G.A.3-1. Split circles and rectangles into 2 and 4 equal shares.
// The known slip: the count is right but the shares are not equal.
Sidekick.game(Sidekick.shell({
  shell: "melonslice",
  title: "Melon Ninja: Fair Shares",
  emoji: "🍉",
  premise: "Hungry guests sit on springs. Slice the melon into equal shares, or somebody goes boing!",
  outro: "Equal shares are all the same size.",
  hint: "Slice right through the middle. Every share must be the same size.",
  tag: "shares_not_equal",
  sky: "sunset",
  rounds: [
    { cut: "box", n: 2 },
    { cut: "round", n: 2 },
    { fix: "box", n: 2, at: [2] },
    { cut: "round", n: 4 },
    { alt: [{ cut: "box", n: 4 }, { fix: "box", n: 4, at: [1, 3, 5] }, { cut: "round", n: 4 }] },
  ],
}));
