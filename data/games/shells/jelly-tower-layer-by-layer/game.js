// Jelly Tower: Layer by Layer. Skill 5.MD.C.5-1.
// Volume of a box as layers: a four-picture lesson (the base from above, one layer, layer on layer, base × height), then the child pours the layers by hand and fills in the total.
// The known slip: adding the three side lengths instead of multiplying
Sidekick.game(Sidekick.shell({
  shell: "jelly",
  title: "Jelly Tower: Layer by Layer",
  emoji: "🍮",
  premise: "How much jelly fills the mold? Watch one layer go in, then another, then another.",
  outro: "Volume is one layer times the number of layers: long × wide × tall.",
  hint: "How many cubes cover the base? That is one layer. How many layers?",
  tag: "adds_the_dimensions",
  rounds: [
    { base: [3, 2], tall: 4, trap: 9 },
    { base: [4, 2], tall: 3, trap: 9 },
    { base: [5, 2], tall: 3, trap: 10 },
    { base: [4, 3], tall: 2, trap: 9 },
    { alt: [{ base: [3, 3], tall: 4, trap: 10 }, { base: [5, 3], tall: 3, trap: 11 }, { base: [6, 2], tall: 4, trap: 12 }, { base: [4, 4], tall: 3, trap: 11 }] }
  ],
}));
