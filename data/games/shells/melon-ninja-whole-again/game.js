// Melon Ninja: Whole Again. Skill 2.G.A.3-3. A whole is 2 halves, 3 thirds, 4 fourths.
// The known slip: one piece is called the whole.
Sidekick.game(Sidekick.shell({
  shell: "melonslice",
  title: "Melon Ninja: Whole Again",
  emoji: "🍊",
  premise: "Oops! The ninja sneezed and the melons fell apart. Put the slices back until each melon is whole.",
  outro: "2 halves, 3 thirds or 4 fourths make one whole.",
  hint: "Thirds: it takes 3 to fill the plate. Fourths: it takes 4.",
  tag: "one_slice_is_the_whole",
  sky: "morning",
  rounds: [
    { whole: 2, cut: "round", tray: [2, 2, 2] },
    { whole: 3, cut: "round", tray: [3, 3, 3, 3, 3] },
    { whole: 4, cut: "box", tray: [4, 4, 4, 4, 4, 4] },
    { whole: 3, cut: "round", tray: [3, 4, 3, 4, 3, 3] },
    { alt: [{ whole: 4, cut: "round", tray: [4, 3, 4, 4, 3, 4, 4] }, { whole: 4, cut: "round", start: 1, tray: [4, 4, 3, 4, 3, 4] }, { whole: 3, cut: "box", tray: [4, 3, 4, 3, 3, 3] }] },
  ],
}));
