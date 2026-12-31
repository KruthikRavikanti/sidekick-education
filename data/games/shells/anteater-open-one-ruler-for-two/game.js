// Anteater Open: One Ruler for Two. Skill 4.NF.A.2-1. A bottom number can be changed: find one that reads both.
// The known slip: "You can't tell, the bottoms are different."
Sidekick.game(Sidekick.shell({
  shell: "anteateropen",
  court: "grass",
  title: "Anteater Open: One Ruler for Two",
  emoji: "📏",
  premise: "Two tongues, two kinds of parts. Find one ruler that reads them both. Then give out the medal!",
  outro: "You can cut the parts smaller. The number changes, but the length stays the same.",
  hint: "Which ruler has a mark at the end of both tongues?",
  tag: "cannot_change_the_bottom",
  rounds: [
    { ruler: [[1, 2], [2, 3]] },
    { ruler: [[3, 4], [2, 3]] },
    { stripes: [[2, 6], [4, 10]], hint: "Tap a tongue. Make the same number of stripes on both." },
    { ruler: [[3, 4], [4, 5]] },
    { alt: [
      { ruler: [[2, 5], [1, 2]] },
      { ruler: [[1, 4], [1, 6]] },
      { ruler: [[1, 3], [5, 12]] }
    ] }
  ],
  spares: [
    { ruler: [[3, 5], [7, 10]] },
    { ruler: [[1, 2], [3, 8]] },
    { ruler: [[5, 6], [3, 4]] },
    { ruler: [[2, 3], [3, 5]] },
    { stripes: [[1, 4], [3, 10]], hint: "Tap a tongue. Make the same number of stripes on both." },
    { stripes: [[3, 4], [6, 10]], hint: "Tap a tongue. Make the same number of stripes on both." },
    { ruler: [[2, 3], [7, 12]] }
  ],
}));
