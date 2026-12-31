// Premiere Panic: Gold Shoes. Skill 7.G.B.4-2. Use A = πr² and C = 2πr.
// The mistake: the whole width goes into the formula where the radius belongs. 6 m across: 3.14 × 6 × 6 instead of 3.14 × 3 × 3, four times too much.
Sidekick.game(Sidekick.shell({
  shell: "premierepanic",
  title: "Premiere Panic: Gold Shoes",
  emoji: "🎨",
  premise: "The round dance floor has to be gold by eight. Load just enough paint, or the guests get gold shoes.",
  outro: "Halve the way across first. Both formulas want the radius.",
  hint: "Is that number the radius, or the whole way across?",
  tag: "whole_width_as_radius",
  rounds: [
    { kind: "floor", across: 6 },
    { kind: "edge", across: 8 },
    { kind: "floor", r: 4 },
    { kind: "floor", across: 14, loaded: true },
    { alt: [
      { kind: "floor", across: 10 },
      { kind: "floor", r: 6 },
      { kind: "edge", across: 12 }
    ] }
  ],
  spares: [
    { kind: "floor", across: 4 },
    { kind: "floor", across: 8 },
    { kind: "edge", across: 6 },
    { kind: "edge", across: 2 },
    { kind: "floor", r: 5 },
    { kind: "floor", r: 3 },
    { kind: "edge", r: 3 },
    { kind: "edge", r: 5 },
    { kind: "floor", across: 16, loaded: true },
    { kind: "edge", across: 18, loaded: true },
    { kind: "edge", r: 6 }
  ]
}));
