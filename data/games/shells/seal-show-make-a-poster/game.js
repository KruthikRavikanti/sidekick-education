// Seal Show: Make a Poster. Skill K.OA.A.3-3. Write a split as a number sentence.
// The known slip: the whole again as one of the parts, 8 = 8 + 3.
Sidekick.game(Sidekick.shell({
  shell: "sealshow",
  title: "Seal Show: Make a Poster",
  emoji: "📝",
  premise: "Share the balls between two seals any way you like. Then make the number cards match!",
  outro: "Parts on the cards, the whole in front. That is a number sentence.",
  hint: "Each card tells about one seal. Count the balls on its nose.",
  tag: "writes_the_whole_as_a_part",
  tent: "candy",
  rounds: [
    { write: 4, tosses: 1, trap: [4, 1] },
    { write: 5, tosses: 2, trap: [5, 2] },
    { write: 5, tosses: 1, not: [3, 2], trap: [5, 1] },
    { write: 8, tosses: 3, trap: [8, 3] },
    { alt: [
      { write: 8, tosses: 2, not: [5, 3], trap: [8, 2] },
      { write: 7, tosses: 3, trap: [7, 3] },
      { write: 6, tosses: 4, not: [3, 3], trap: [6, 4] }
    ] }
  ],
}));
