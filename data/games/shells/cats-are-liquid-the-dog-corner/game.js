// Cats Are Liquid: The Dog's Corner. Skill 3.MD.C.7-4. The area of an L: cut it into two rectangles, or take the corner off the whole box.
// The mistake: the two longest sides are multiplied, as if the missing corner was there. 4 by 5 with a 2 by 3 bite gives 20 and not 14.
Sidekick.game(Sidekick.shell({
  shell: "liquidcats",
  title: "Cats Are Liquid: The Dog's Corner",
  emoji: "🐶",
  time: "night",
  premise: "One corner of the box belongs to Biscuit the dog. Fill the rest with cat!",
  outro: "Cut an L into two boxes, fill both, and add. The missing corner does not count.",
  hint: "Each room is a small box. How wide is it, and how high?",
  tag: "fills_the_missing_corner",
  rounds: [
    { kind: "wall", w: 5, h: 4, bite: [3, 2], at: "tr", grid: true },
    { kind: "wall", w: 6, h: 5, bite: [2, 3], at: "br" },
    { kind: "bite", w: 8, h: 4, bite: [3, 2], at: "tl" },
    { kind: "wall", w: 7, h: 5, bite: [4, 2], at: "tl" },
    { alt: [
      { kind: "wall", w: 6, h: 6, bite: [2, 4], at: "tr" },
      { kind: "wall", w: 8, h: 5, bite: [5, 3], at: "br" },
      { kind: "wall", w: 7, h: 6, bite: [3, 4], at: "bl" }
    ] }
  ],
  spares: [
    { kind: "wall", w: 5, h: 5, bite: [3, 3], at: "tr", grid: true },
    { kind: "wall", w: 6, h: 4, bite: [2, 2], at: "tl" },
    { kind: "wall", w: 7, h: 5, bite: [2, 3], at: "br" },
    { kind: "bite", w: 9, h: 4, bite: [3, 1], at: "br" },
    { kind: "bite", w: 7, h: 5, bite: [4, 3], at: "tr" }
  ]
}));
