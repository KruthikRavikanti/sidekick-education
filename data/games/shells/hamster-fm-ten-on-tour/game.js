// Hamster FM: Ten on Tour. Skill 1.NBT.C.5-1. 10 more than a two-digit number: one whole ten farther, and the ones stay.
// The mistake: the start is counted too. 47, 48, 49 ... and the tenth number is 56, not 57.
Sidekick.game(Sidekick.shell({
  shell: "hamsterfm",
  title: "Hamster FM: Ten on Tour",
  emoji: "📻",
  premise: "The Ten Hamsters always travel as ten. Find the station that is 10 more!",
  outro: "Ten more is one whole ten farther. The ones stay the same.",
  hint: "The first hamster sits on the seat after DJ Seal.",
  tag: "counts_the_start_too",
  rounds: [
    { kind: "more", n: 47 },
    { kind: "line", n: 32 },
    { kind: "more", n: 65, fix: true },
    { kind: "more", n: 80 },
    { alt: [
      { kind: "more", n: 78 },
      { kind: "more", n: 36 },
      { kind: "more", n: 59 }
    ] }
  ],
  spares: [
    { kind: "more", n: 24 },
    { kind: "more", n: 83 },
    { kind: "more", n: 12 },
    { kind: "line", n: 54 },
    { kind: "line", n: 71 },
    { kind: "line", n: 43 }
  ]
}));
