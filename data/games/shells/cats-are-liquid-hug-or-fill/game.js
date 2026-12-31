// Cats Are Liquid: Hug or Fill? Skill 3.MD.C.7-1. Tile a rectangle: its area is rows times columns, side times side.
// The mistake: all four sides are added. 4 by 6 gives 20, the way around, and not the 24 squares inside.
Sidekick.game(Sidekick.shell({
  shell: "liquidcats",
  title: "Cats Are Liquid: Hug or Fill?",
  emoji: "🐱",
  premise: "Puddle the cat is liquid. Pull him long enough to fill every square of the box!",
  outro: "Rows times columns fills the inside. Going around is only a hug.",
  hint: "How many squares are in one row? How many rows?",
  tag: "goes_around_the_box",
  rounds: [
    { kind: "pull", rows: 4, cols: 6, grid: true },
    { kind: "pull", rows: 5, cols: 7 },
    { kind: "box", cat: 30, cols: 6 },
    { kind: "pull", rows: 2, cols: 9 },
    { alt: [
      { kind: "pull", rows: 5, cols: 8 },
      { kind: "pull", rows: 6, cols: 9 },
      { kind: "pull", rows: 6, cols: 7 }
    ] }
  ],
  spares: [
    { kind: "pull", rows: 3, cols: 7, grid: true },
    { kind: "pull", rows: 5, cols: 9 },
    { kind: "pull", rows: 4, cols: 9 },
    { kind: "pull", rows: 2, cols: 7 },
    { kind: "box", cat: 24, cols: 4 },
    { kind: "box", cat: 16, cols: 2 },
    { kind: "box", cat: 20, cols: 5 }
  ]
}));
