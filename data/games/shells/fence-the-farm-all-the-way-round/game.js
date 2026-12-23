// Fence the Farm: All the Way Round. Skill 3.MD.D.8-1.
// Perimeter: one fence piece for every step round the outside of a pen.
// Counting the squares inside instead (a 4 by 3 pen, "12") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "fence",
  title: "Fence the Farm: All the Way Round",
  emoji: "🐑",
  premise: "The animals need a fence! Buy a piece for every step round the pen.",
  outro: "Fence goes round the outside. Add every side.",
  hint: "Walk round the pen. Add the top, the side, the bottom and the other side.",
  tag: "finds_the_area",
  rounds: [
    { around: [3, 2], trap: 6 },
    { around: [4, 3], trap: 12 },
    { around: [5, 2], trap: 10 },
    { around: [6, 4], trap: 24 },
    { alt: [{ around: [5, 3], trap: 15 }, { around: [7, 2], trap: 14 }, { around: [8, 3], trap: 24 }, { around: [5, 4], trap: 20 }] },
  ],
}));
