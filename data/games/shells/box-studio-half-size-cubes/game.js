// Box Studio: Half-Size Cubes. Skill 6.G.A.2-1. A box with a fraction edge can be packed with fraction cubes.
// The known slip: unit cubes must be whole, so a strip of the box stays empty.
Sidekick.game(Sidekick.shell({
  shell: "boxstudio",
  title: "Box Studio: Half-Size Cubes",
  emoji: "🧊",
  premise: "Some boxes are two and a half units long. Find the cubes that pack them with no empty strip.",
  outro: "Little cubes can measure any box. 8 half-size cubes make 1 whole cube.",
  hint: "Pick a cube that fits evenly along every edge.",
  tag: "only_whole_cubes",
  bench: "pack",
  rounds: [
    { box: [2.5, 1, 1], sizes: [1, 1/2], s: 1/2, trap: [1, 2, 1, 1], ask: "This box is 2½ long. Fill it with no empty space." },
    { box: [1, 1, 1], sizes: [1/2], s: 1/2, trap: [1/2, 2, 1, 1], ask: "How many ½ cubes fill a 1 by 1 by 1 box? Pack them.", hint: "Two fit along each edge. That is along, back and up.", why: "2 is only the first row. The box also goes back and up." },
    { box: [1.5, 1, 0.5], sizes: [1, 1/2], s: 1/2, trap: [1, 1, 1, 1], hint: "This box is only ½ tall. A whole cube pokes out." },
    { box: [4/3, 2/3, 1], sizes: [1, 1/2, 1/3], s: 1/3, trap: [1/2, 2, 1, 2], ask: "Only one cube size fits this box evenly. Find it and fill the box.", hint: "The edges are 1⅓, ⅔ and 1. Which cube fits all three?" },
    { alt: [
      { box: [2, 1.5, 1], sizes: [1, 1/2], s: 1/2, trap: [1, 2, 1, 1] },
      { box: [1.25, 0.5, 1], sizes: [1/2, 1/4], s: 1/4, trap: [1/2, 2, 1, 2] },
      { box: [5/3, 1, 1/3], sizes: [1, 1/2, 1/3], s: 1/3, trap: [1, 1, 1, 1] }] }
  ],
}));
