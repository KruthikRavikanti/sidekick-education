// Melon Ninja: Half and Quarter. Skill 1.G.A.3-2. The words halves, fourths, quarters, half of.
// The known slip: calling any piece a half.
Sidekick.game(Sidekick.shell({
  shell: "melonslice",
  title: "Melon Ninja: Half and Quarter",
  emoji: "😋",
  premise: "Momo the monster is hungry. He only says a word: half, fourth or quarter. Slice and feed him!",
  outro: "A half is 1 of 2 equal shares. A fourth, or a quarter, is 1 of 4.",
  hint: "Half: 2 equal shares. Fourth or quarter: 4 equal shares.",
  tag: "any_piece_is_a_half",
  sky: "jungle",
  rounds: [
    { feed: "half", cut: "round" },
    { feed: "fourth", cut: "box" },
    { feed: "quarter", cut: "round", ask: "A quarter is a fourth. Feed Momo a quarter!" },
    { feed: "half", cut: "box" },
    { alt: [{ feed: "quarter", cut: "box" }, { feed: "fourth", cut: "round" }, { feed: "quarter", cut: "round" }] },
  ],
}));
