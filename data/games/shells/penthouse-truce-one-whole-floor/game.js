// Penthouse Truce: One Whole Floor. Skill 8.EE.C.7-4. {2/3}x + 1 = 5: 2 thirds are 4 m, one third is 2 m, so 3 thirds are 6 m.
// The slip: only half of the fraction is undone. 4 × 3 = 12, or 4 ÷ 2 = 2.
Sidekick.game(Sidekick.shell({
  shell: "penthouse",
  title: "Penthouse Truce: One Whole Floor",
  emoji: "🎩",
  premise: "The new tenant never takes off his stilts. Build a floor that is exactly as high as he is.",
  outro: "Two thirds of x is 2 parts out of 3. Divide by 2 to get one part, then times 3 for all of x.",
  hint: "How many slabs is the part you know? How many slabs make one whole floor?",
  tag: "undoes_half_of_the_fraction",
  rounds: [
    { kind: "floor", eq: "2/3x + 1 = 5" },
    { kind: "floor", eq: "3/4x = 9" },
    { kind: "floor", eq: "0.4x − 2 = 4" },
    { kind: "floor", eq: "3/2x + 3 = 15" },
    { alt: [
      { kind: "floor", eq: "2/5x + 3 = 11" },
      { kind: "floor", eq: "5/6x − 4 = 11" },
      { kind: "floor", eq: "1.5x + 2 = 17" }
    ] }
  ],
  spares: [
    { kind: "floor", eq: "3/5x + 2 = 8" },
    { kind: "floor", eq: "4/5x − 3 = 9" },
    { kind: "floor", eq: "2/7x = 4" },
    { kind: "floor", eq: "5/8x = 10" },
    { kind: "floor", eq: "0.6x − 1 = 11" },
    { kind: "floor", eq: "2.5x + 5 = 20" }
  ]
}));
