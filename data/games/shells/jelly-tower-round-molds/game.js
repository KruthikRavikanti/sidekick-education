// Jelly Tower: Round Molds. Skill 8.G.C.9-1.
// The volume of a cylinder as a circle layer times the height: every drop in the pan is worth π, so one layer is r × r drops, poured once for every layer. Some molds give the way across instead of the radius.
// The known slip: squaring the whole way across instead of the radius, or using 2 × r for the layer
Sidekick.game(Sidekick.shell({
  shell: "jelly",
  title: "Jelly Tower: Round Molds",
  emoji: "🍮",
  premise: "Round molds! One layer is a circle: π × r × r. Then stack the layers.",
  outro: "A round mold holds π × r × r × height.",
  hint: "What is the radius? One layer is π × r × r. Then times the layers.",
  tag: "uses_diameter_for_radius",
  rounds: [
    { cyl: 2, tall: 3, trap: 6 },
    { cyl: 3, tall: 2, across: true, trap: 72 },
    { cyl: 2, tall: 5, across: true, trap: 80 },
    { cyl: 4, tall: 2, trap: 16 },
    { alt: [{ cyl: 3, tall: 4, across: true, trap: 144 }, { cyl: 5, tall: 2, trap: 20 }, { cyl: 3, tall: 3, across: true, trap: 108 }, { cyl: 2, tall: 6, across: true, trap: 96 }, { cyl: 4, tall: 3, trap: 24 }] }
  ],
}));
