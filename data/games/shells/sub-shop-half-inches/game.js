// Sub Shop: Half Inches. Skill 3.MD.B.4-1.
// Reading a ruler to the nearest half inch, played on the deli shell with half-inch marks.
// Rounding to a whole inch (or treating the small mark as a whole inch) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "deli",
  max: 6,
  step: 0.5,
  title: "Sub Shop: Half Inches",
  emoji: "🥪",
  premise: "The snack-size subs are back. These customers order by the half inch, so watch the small marks.",
  outro: "The small mark halfway between two numbers is a half inch.",
  hint: "The small mark between two numbers is a half inch. Count the whole inches, then add the half.",
  tag: "rounds_to_whole_inch",
  rounds: [
    { length: 2.5, from: 0, why: "That piece is 3 inches. For 2½, go to the 2 and then one small mark more." },
    { length: 3.5, from: 1, end: 6, trap: 4, why: "That piece is 3 inches. The small mark after it adds the half." },
    { measure: true, length: 2.5, from: 1, options: [2.5, 3.5, 3, 2] },
    { length: 1.5, from: 2, trap: 4, why: "That piece is 2 inches. 1½ is one whole inch and one small mark." },
    { alt: [
      { length: 2.5, from: 1, trap: 4 },
      { length: 3.5, from: 0.5, end: 6 },
      { length: 1.5, from: 1.5, trap: 3.5 },
      { length: 4.5, from: 0, end: 6 },
    ] },
  ],
}));
