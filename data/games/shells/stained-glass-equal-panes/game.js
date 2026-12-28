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
    { lead: 2, shape: "rect", ask: "2 mice, 2 spots of light. Make 2 equal panes!" },
    { lead: 3, shape: "rect", ask: "3 mice want to dance. Make 3 equal panes!" },
    { lead: 3, shape: "round", ask: "A round window for 3 mice. Make 3 equal panes!" },
    { lead: 3, shape: "round", at: [0, 3, 6], ask: "One mouse says: not fair! Make 3 equal panes." },
    { alt: [{ lead: 4, shape: "rect", ask: "4 mice for the big ball! Make 4 equal panes." }, { lead: 4, shape: "round", ask: "4 mice in a ring! Make 4 equal panes." }, { lead: 3, shape: "rect", at: [2, 5], ask: "One mouse got a tiny spot. Make 3 equal panes!" }] },
  ],
}));
