// Jelly Tower: Layer by Layer. Skill 5.MD.C.5-1.
// Volume of a box as layers: the child sweeps cubes into a pan for one layer, pours the pan in once for every layer, and lifts the mold off. In round 1 the mold is glass, later it is tin. Penguin only bounces when the jelly is full to the top.
// The known slip: adding the three side lengths instead of multiplying
Sidekick.game(Sidekick.shell({
  shell: "jelly",
  title: "Jelly Tower: Layer by Layer",
  emoji: "🍮",
  premise: "Penguin wants to bounce! Fill the pan for one layer, then pour it in layer by layer.",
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
