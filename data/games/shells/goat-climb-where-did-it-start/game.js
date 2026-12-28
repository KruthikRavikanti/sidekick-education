// Goat Climb: Where Did It Start? Skill 1.OA.D.8-2. Find the unknown in ? - b = c.
// The known slip: subtracting b from c.
Sidekick.game(Sidekick.shell({
  shell: "goatclimb",
  title: "Goat Climb: Where Did It Start?",
  emoji: "🚩",
  sky: "fall",
  premise: "You see where the goat landed. Can you find the ledge it jumped from?",
  outro: "To find the start, hop back up. ? − 3 = 5, so 5 + 3 = 8.",
  hint: "Play it backward. Go up instead of down.",
  tag: "subtracts_to_find_the_start",
  rounds: [
    { kind: "undo", b: 3, c: 5, trap: 2 },
    { kind: "undo", b: 6, c: 4, trap: 2 },
    { kind: "undo", b: 2, c: 7, trap: 5 },
    { kind: "undo", b: 5, c: 6, trap: 1 },
    { alt: [
      { kind: "undo", b: 4, c: 8, trap: 4 },
      { kind: "undo", b: 7, c: 3, trap: 4 },
      { kind: "undo", b: 5, c: 8, trap: 3 }
    ] }
  ],
}));
