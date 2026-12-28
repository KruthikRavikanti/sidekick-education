// Ice Palace: Penguin Movers. Skill 5.MD.C.4-1. Count the unit cubes in a block, layer by layer.
// The known slip: counting the squares on the outside, 32 for a 3 by 2 by 2 block.
Sidekick.game(Sidekick.shell({
  shell: "icepalace",
  title: "Ice Palace: Penguin Movers",
  emoji: "🐧",
  premise: "Every penguin carries one cube. Lift the layers, look inside, and call just enough penguins!",
  outro: "Count the cubes in one layer. Then count that many for every layer.",
  hints: ["How many cubes are in one layer?", "Every layer has the same number of cubes."],
  tag: "counts_faces",
  sky: 1,
  rounds: [
    { kind: "count", size: [2, 2, 2], ask: "Move the queen’s ice chair! One cube each. How many penguins?" },
    { kind: "count", size: [3, 2, 2], ask: "Move her ice couch! One cube each. How many penguins?" },
    { kind: "count", size: [5, 3, 1], ask: "Move her ice bed! One cube each. How many penguins?" },
    { kind: "count", size: [4, 2, 3], ask: "Move her ice piano! One cube each. How many penguins?" },
    { alt: [{ kind: "count", size: [3, 3, 2], ask: "Move her ice bathtub! One cube each. How many penguins?" }, { kind: "count", size: [3, 2, 3], ask: "Move her ice fridge! One cube each. How many penguins?" }, { kind: "count", size: [2, 2, 4], ask: "Move her ice clock! One cube each. How many penguins?" }] }
  ],
}));
