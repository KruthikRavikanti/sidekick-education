// Hat Trick: One Lonely Moth. Skill 3.OA.C.7-1. Facts for 0, 1, 2, 5 and 10.
// The slip: 7 × 0 is 7. Seven hats with nobody inside still give no rabbit at all.
Sidekick.game(Sidekick.shell({
  shell: "hattrick",
  title: "Hat Trick: One Lonely Moth",
  emoji: "🎩",
  premise: "Barnaby pulls long chains of rabbits out of his hats. Well, out of some of his hats.",
  outro: "Groups of 0 are always 0, no matter how many groups there are. And no groups is 0 too.",
  hint: "How many hats? How many are in each one? Tap a poster to look inside.",
  tag: "times_zero_keeps_the_number",
  rounds: [
    { pull: [[4, 2], [4, 0]] },
    { pull: [[6, 1], [6, 0]] },
    { pull: [[7, 5], [9, 0]] },
    { pull: [[0, 8], [8, 10]], ask: "Look, one poster has no hats! How many carrots for each trick?", hint: "No hats means no rabbits can come out." },
    { alt: [
      { pull: [[9, 5], [3, 0], [10, 2]] },
      { pull: [[0, 6], [8, 5], [7, 1]] },
      { pull: [[5, 0], [9, 10], [6, 2]] },
      { pull: [[8, 0], [10, 1], [7, 2]] }] }
  ],
  spares: [
    { pull: [[5, 2], [5, 0]] },
    { pull: [[8, 1], [8, 0]] },
    { pull: [[6, 5], [7, 0]] },
    { pull: [[0, 9], [7, 10]], ask: "Look, one poster has no hats! How many carrots for each trick?" }
  ],
}));
