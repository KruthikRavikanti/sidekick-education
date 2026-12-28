// Camp Sticks: Pull the Rope Tight. Skill K.G.B.5-2. Draw shapes with the right number of sides, and make the sides straight.
// The known slip: curvy sides on a shape that has straight ones.
Sidekick.game(Sidekick.shell({
  shell: "campsticks",
  title: "Camp Sticks: Pull the Rope Tight",
  emoji: "⛺",
  premise: "Make a picnic cloth from a loop of rope. Hook the corners, then pull the sides straight!",
  kind: "rope",
  outro: "Triangles and rectangles have straight sides.",
  hint: "One peg for each corner. Then wind it until no side is curvy.",
  tag: "draws_curved_sides",
  rounds: [
    { draw: "triangle", pegs: "four" },
    { draw: "rectangle", pegs: "six" },
    { draw: "square", pegs: "grid" },
    { draw: "hexagon", pegs: "ring" },
    { alt: [
      { draw: "rectangle", pegs: "grid" },
      { draw: "triangle", pegs: "ring" },
      { draw: "hexagon", pegs: "six" }
    ] }
  ],
}));
