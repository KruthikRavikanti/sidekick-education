// Stained Glass: Equal Panes. Skill 2.G.A.3-1. Split circles and rectangles into 2, 3 or 4 equal shares.
// The known slip: 3 panes are called thirds, even when they are not equal.
Sidekick.game(Sidekick.shell({
  shell: "stainedglass",
  title: "Stained Glass: Equal Panes",
  emoji: "🪟",
  premise: "The castle hall is dark. Lay lead strips so every mouse gets the same patch of light!",
  outro: "Halves, thirds and fourths are equal shares.",
  hint: "Slide the strips until all the panes are the same size.",
  tag: "panes_not_equal",
  hall: "night",
  rounds: [
    { lead: 2, shape: "rect" },
    { lead: 3, shape: "rect" },
    { lead: 3, shape: "round" },
    { lead: 3, shape: "round", at: [0, 3, 6] },
    { alt: [{ lead: 4, shape: "rect" }, { lead: 4, shape: "round" }, { lead: 3, shape: "rect", at: [2, 5] }] },
  ],
}));
