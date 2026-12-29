// Firefly Night: Ten Plus Some. Skill K.NBT.A.1-2. Write a teen number as 10 and some ones, 16 = 10 + 6.
// The known slip: 16 = 1 + 6.
Sidekick.game(Sidekick.shell({
  shell: "firefly",
  title: "Firefly Night: Ten Plus Some",
  emoji: "🏮",
  sky: "garden",
  premise: "Dark flowers are waiting for light. Hang a lantern, then catch the rest!",
  outro: "A teen number is 10 plus some more. 16 = 10 + 6.",
  hint: "The 1 in a teen number is a full ten.",
  tag: "writes_teen_as_one_plus_ones",
  rounds: [
    { kind: "sum", n: 13, trap: 4 },
    { kind: "sum", n: 16, trap: 7 },
    { kind: "sum", n: 11, trap: 2 },
    { kind: "sum", n: 18, trap: 9 },
    { alt: [
      { kind: "sum", n: 15, trap: 6 },
      { kind: "sum", n: 17, trap: 8 },
      { kind: "sum", n: 14, trap: 5 }
    ] }
  ],
}));
