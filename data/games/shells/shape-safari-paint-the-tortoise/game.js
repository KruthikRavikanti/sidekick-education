// Shape Safari: Paint the Tortoise. Skill 2.G.A.1-1. Triangles, quadrilaterals, pentagons, hexagons and cubes, named by counting.
// The known slip: naming a shape by how it looks.
Sidekick.game(Sidekick.shell({
  shell: "shapesafari",
  title: "Shape Safari: Paint the Tortoise",
  emoji: "🐢",
  premise: "The tortoise wants a new coat for her photo. Paint the plates that match each paint pot!",
  kind: "paint",
  outro: "Count the sides. That gives the name.",
  hint: "Go around the plate and count its sides.",
  tag: "names_by_look",
  rounds: [
    { pots: [4], plates: 1 },
    { pots: [5], plates: 2 },
    { pots: [5, 6], plates: 3 },
    { pots: ["cube"], plates: "boxes", hint: "Every face of a cube is the same square." },
    { alt: [
      { pots: [3, 4], plates: 4 },
      { pots: [4, 6], plates: 2 },
      { pots: [5, 6], plates: 1 }
    ] }
  ],
}));
