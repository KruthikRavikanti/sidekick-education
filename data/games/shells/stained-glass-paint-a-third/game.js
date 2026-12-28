// Stained Glass: Paint a Third. Skill 2.G.A.3-2. The words halves, thirds, fourths, a third of.
// The known slip: "a third" means 3 pieces.
Sidekick.game(Sidekick.shell({
  shell: "stainedglass",
  title: "Stained Glass: Paint a Third",
  emoji: "🎨",
  premise: "Blaze gets orders with one word: half, a third, a fourth. Set the panes and paint the right share!",
  outro: "A third is one of 3 equal shares.",
  hint: "A third: set 3 equal panes, then paint only 1.",
  tag: "a_third_is_three_pieces",
  hall: "rose",
  rounds: [
    { paint: ["third"], shape: "rect" },
    { paint: ["fourth"], shape: "round" },
    { paint: ["half", "half"], shape: "rect" },
    { paint: ["third", "third"], shape: "round" },
    { alt: [{ paint: ["fourth", "fourth"], shape: "rect" }, { paint: ["third"], shape: "round" }, { paint: ["fourth", "fourth", "fourth"], shape: "round" }] },
  ],
}));
