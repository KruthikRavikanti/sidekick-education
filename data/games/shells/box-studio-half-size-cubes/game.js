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
    { box: [2.5, 1, 1], sizes: [1, 1/2], s: 1/2, trap: [1, 2, 1, 1], ask: "A box for long pencils, 2½ units long. Pack it full of cubes." },
    { box: [1, 1, 1], sizes: [1/2], s: 1/2, trap: [1/2, 2, 1, 1], ask: "One snow globe, one 1 by 1 by 1 box. How many ½ cubes fill it?", hint: "Two fit along each edge. That is along, back and up.", why: "2 is only the first row. The box also goes back and up." },
    { box: [1.5, 1, 0.5], sizes: [1, 1/2], s: 1/2, trap: [1, 1, 1, 1], ask: "A sandwich box, 1½ by 1 by ½. Pack it full of cubes.", hint: "This box is only ½ tall. A whole cube pokes out." },
    { box: [4/3, 2/3, 1], sizes: [1, 1/2, 1/3], s: 1/3, trap: [1/2, 2, 1, 2], ask: "A box for one tall teapot. Only one cube size fits it evenly. Find it.", hint: "The edges are 1⅓, ⅔ and 1. Which cube fits all three?" },
    { alt: [
      { box: [2, 1.5, 1], sizes: [1, 1/2], s: 1/2, trap: [1, 2, 1, 1], ask: "A box for two left shoes, 2 by 1½ by 1. Pack it full of cubes." },
      { box: [1.25, 0.5, 1], sizes: [1/2, 1/4], s: 1/4, trap: [1/2, 2, 1, 2], ask: "A box for one comic book, 1¼ by ½ by 1. Pack it full of cubes." },
      { box: [5/3, 1, 1/3], sizes: [1, 1/2, 1/3], s: 1/3, trap: [1, 1, 1, 1], ask: "A flat box for a poster, 1⅔ by 1 by ⅓. Pack it full of cubes." }] }
  ],
}));
