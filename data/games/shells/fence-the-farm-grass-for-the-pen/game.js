// Fence the Farm: Grass for the Pen. Skill 3.MD.C.7-2.
// Area: one square of grass for every square inside a pen.
// Adding the sides instead (a 4 by 3 pen, "14") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "fence",
  title: "Fence the Farm: Grass for the Pen",
  emoji: "🐑",
  premise: "The pen is bare dirt! Bring one square of grass for every square inside.",
  outro: "Grass covers the inside. Rows times columns.",
  hint: "How many squares in one row? How many rows?",
  tag: "finds_the_perimeter",
  rounds: [
    { inside: [3, 2], trap: 10 },
    { inside: [4, 3], trap: 14 },
    { inside: [6, 2], trap: 16 },
    { inside: [5, 4], trap: 18 },
    { alt: [{ inside: [7, 3], trap: 20 }, { inside: [8, 2], trap: 20 }, { inside: [6, 5], trap: 22 }, { inside: [5, 3], trap: 16 }] },
  ],
}));
