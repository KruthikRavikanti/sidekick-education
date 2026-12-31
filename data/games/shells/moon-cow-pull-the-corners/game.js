// Moon Cow: Pull the Corners. Skill 2.G.A.1-1. Triangle, quadrilateral, pentagon and hexagon: the name says how many corners.
// The slip: the two hard names are mixed up, a shape with 5 sides is called a hexagon and one with 6 a pentagon.
Sidekick.game(Sidekick.shell({
  shell: "mooncow",
  title: "Moon Cow: Pull the Corners",
  emoji: "🐮",
  premise: "Doris the cow wants to jump over the moon! Teams of hens hold her cloth, one hen for each corner.",
  outro: "The name tells how many corners: triangle 3, quadrilateral 4, pentagon 5, hexagon 6.",
  hint: "Six ends with an x. Which name has an x in it?",
  tag: "mixes_up_pentagon_and_hexagon",
  rounds: [
    { kind: "pull", name: "hexagon", start: 0 },
    { kind: "pull", name: "pentagon", start: 3 },
    { kind: "squads", cloths: ["house", "kite", "longsix"], hint: "Count the corners of each cloth. Then read the names." },
    { kind: "pull", name: "hexagon", start: 4 },
    { alt: [
      { kind: "squads", cloths: ["ell", "shield", "sail"] },
      { kind: "squads", cloths: ["slant", "arrow", "longfive"] },
      { kind: "squads", cloths: ["house", "ell", "flag"] },
      { kind: "squads", cloths: ["longfive", "lamp", "ell"] }
    ] }
  ],
  spares: [
    { kind: "pull", name: "pentagon", start: 0 },
    { kind: "pull", name: "hexagon", start: 3 },
    { kind: "pull", name: "pentagon", start: 6 },
    { kind: "squads", cloths: ["arrow", "door", "house"], hint: "Count the corners of each cloth. Then read the names." },
    { kind: "squads", cloths: ["flag", "shield", "longsix"], hint: "Count the corners of each cloth. Then read the names." }
  ]
}));
