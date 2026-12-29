// Shadow Sculptor: Fill the Glass. Skill 5.MD.C.5-2. V = B × h: the whole floor (or the whole front) times the number of layers.
// The known slip: using one side of the floor instead of all its squares.
Sidekick.game(Sidekick.shell({
  shell: "shadowsculpt",
  title: "Shadow Sculptor: Fill the Glass",
  emoji: "🧊",
  premise: "A crowd of cubes wants to stand in the glass. Pull it to the right size, then let them in!",
  outro: "All the floor squares times the layers. That is the volume.",
  hint: "Count all the squares on the floor. That is one layer.",
  tag: "base_area_as_base_length",
  clays: ["🔵", "🟠", "🟢", "🟡", "🌸", "🟣"],
  rounds: [
    { fill: 12, floor: ["000", "111", "111"], trap: 4, hint: "One layer takes 6 cubes. How many layers do 12 cubes make?" },
    { fill: 15, floor: ["100", "100", "111"], trap: 5, hint: "Count every yellow square, also round the corner." },
    { fill: 16, front: [4, 2], trap: 4, hint: "The front has 4 × 2 squares. That is one slice." },
    { fill: 18, floor: ["111", "111", "111"], trap: 6, hint: "One layer is 3 × 3." },
    { alt: [
      { fill: 18, floor: ["110", "110", "110"], trap: 6 },
      { fill: 12, floor: ["000", "110", "110"], trap: 6 },
      { fill: 20, floor: ["010", "111", "010"], trap: 6 }
    ] }
  ],
}));
