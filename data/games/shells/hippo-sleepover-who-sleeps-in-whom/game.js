// Hippo Sleepover: Who Sleeps in Whom? Skill 4.NBT.A.1-1. A digit is worth 10 times as much one place to the left: 4,000 is 10 times as much as 400.
// The mistake: "10 times" makes the child multiply, whichever number was asked for. "4,000 is 10 times as much as what?" becomes 40,000.
Sidekick.game(Sidekick.shell({
  shell: "hipposleepover",
  title: "Hippo Sleepover: Who Sleeps in Whom?",
  emoji: "🦛",
  premise: "The big hippo yawns, and ten little ones sleep in his belly. Make everybody the right size!",
  outro: "First ask who is 10 times as much. The other one is the small one.",
  hint: "Who is 10 times as much? That one is the big one.",
  tag: "ten_times_from_the_wrong_side",
  rounds: [
    { kind: "pull", big: 4000, name: "Pip" },
    { kind: "pull", small: 30, name: "Lulu" },
    { kind: "pull", digits: [2663, 1] },
    { kind: "pull", mid: 200, name: "Bea", two: "Bo" },
    { alt: [
      { kind: "pull", mid: 500, name: "Pip", two: "Dot" },
      { kind: "pull", mid: 900, name: "Lulu", two: "Bo" },
      { kind: "pull", mid: 80, name: "Bea", two: "Kit" }
    ] }
  ],
  spares: [
    { kind: "pull", big: 70, name: "Bea" },
    { kind: "pull", big: 900, name: "Dot" },
    { kind: "pull", big: 20000, name: "Bea" },
    { kind: "pull", big: 5000, name: "Lulu" },
    { kind: "pull", small: 600, name: "Pip" },
    { kind: "pull", small: 80, name: "Kit" },
    { kind: "pull", digits: [4882, 1] },
    { kind: "pull", digits: [7715, 0] },
    { kind: "pull", digits: [3550, 1] }
  ]
}));
