// Goat Climb: Ladder to the Kid. Skill 1.OA.B.4-1. Solve 10 - 8 by thinking 8 + ? = 10.
// The known slip: not seeing that adding helps, counting back and miscounting.
Sidekick.game(Sidekick.shell({
  shell: "goatclimb",
  title: "Goat Climb: Ladder to the Kid",
  emoji: "🪜",
  sky: "noon",
  premise: "A little goat is stuck on a high ledge. Build a ladder just long enough!",
  outro: "10 − 8 is how far it is from 8 up to 10. Think 8 + ? = 10.",
  hint: "Count up from the low ledge to the high one.",
  tag: "miscounts_instead_of_adding_up",
  rounds: [
    { kind: "up", a: 8, c: 10, trap: 3 },
    { kind: "up", a: 9, c: 15, trap: 7 },
    { kind: "up", a: 7, c: 12, trap: 6 },
    { kind: "up", a: 11, c: 14, trap: 4 },
    { alt: [
      { kind: "up", a: 8, c: 15, trap: 8 },
      { kind: "up", a: 9, c: 13, trap: 5 },
      { kind: "up", a: 6, c: 14, trap: 9 }
    ] }
  ],
}));
