// Cheese Toes: The Raft with Holes. Skill 1.NBT.C.4-2. Add a two-digit number and a multiple of 10: 34 + 20.
// The mistake: adds the tens and forgets the ones, so 34 + 20 becomes 50.
Sidekick.game(Sidekick.shell({
  shell: "cheesetoes",
  title: "Cheese Toes: The Raft with Holes",
  emoji: "🛟",
  premise: "Everybody hangs their toes through the raft. A big one needs ten holes, a tot needs one.",
  outro: "34 + 20 is 5 tens, and the 4 ones are still there: 54.",
  hint: "Count the rows of ten first. Who has only one toe?",
  tag: "forgets_the_ones",
  place: "lake",
  rounds: [
    { kind: "raft", a: 23, b: 20 },
    { kind: "raft", a: 34, b: 30 },
    { kind: "raft", a: 15, b: 40, huts: true },
    { kind: "raft", a: 50, b: 28, huts: true },
    { alt: [
      { kind: "raft", a: 45, b: 30, huts: true },
      { kind: "raft", a: 52, b: 20, huts: true },
      { kind: "raft", a: 37, b: 10, huts: true }
    ] }
  ],
  spares: [
    { kind: "raft", a: 12, b: 30 },
    { kind: "raft", a: 26, b: 10 },
    { kind: "raft", a: 24, b: 50, huts: true },
    { kind: "raft", a: 33, b: 20, huts: true },
    { kind: "raft", a: 30, b: 29, huts: true },
    { kind: "raft", a: 20, b: 41, huts: true }
  ]
}));
