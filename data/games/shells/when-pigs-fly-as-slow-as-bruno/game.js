// When Pigs Fly: As Slow as Bruno. Skill 1.G.A.3-3. More equal shares means smaller shares.
// The slip: counting the pieces and not looking how big they are. One fourth for one half is not as much.
Sidekick.game(Sidekick.shell({
  shell: "pigsfly",
  title: "When Pigs Fly: As Slow as Bruno",
  emoji: "🐗",
  premise: "Bruno floats down like a feather. Patch a parachute with just as much cloth for Pip.",
  outro: "Cut in 4, and every share is small. Two fourths are as much as one half.",
  hint: "Do not count the pieces. Look how big they are.",
  tag: "counts_pieces_not_size",
  rounds: [
    { patch: 4, need: [1, 2], shape: "round", cloth: 0 },
    { patch: 2, need: [2, 4], shape: "rect", cloth: 2 },
    { patch: 4, need: [2, 2], shape: "square", cloth: 1 },
    { patch: 2, need: [1, 1], shape: "round", cloth: 3, ask: "Bruno has 1 whole blanket! Give Pip just as much cloth." },
    { alt: [
      { patch: 2, need: [4, 4], shape: "rect", cloth: 4 },
      { patch: 4, need: [1, 2], shape: "square", way: "x", cloth: 5 },
      { patch: 4, need: [1, 1], shape: "round", cloth: 1, ask: "Bruno has 1 whole blanket! Give Pip just as much cloth." }] }
  ],
  spares: [
    { patch: 4, need: [1, 2], shape: "rect", cloth: 3 },
    { patch: 4, need: [2, 2], shape: "round", cloth: 4 },
    { patch: 2, need: [2, 4], shape: "square", cloth: 0 },
    { patch: 2, need: [1, 1], shape: "square", cloth: 2, ask: "Bruno has 1 whole blanket! Give Pip just as much cloth." }
  ],
}));
