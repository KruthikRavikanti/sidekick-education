// Snowball Roll: Move the Snow. Skill 2.NBT.B.9-2. Explain why 38 + 25 is the same as 40 + 23.
// The known slip: seeing two different problems, or changing only one of the numbers.
Sidekick.game(Sidekick.shell({
  shell: "snowroll",
  title: "Snowball Roll: Move the Snow",
  emoji: "🧣",
  sky: "dusk",
  premise: "Move snow from one pile to the other. The total never changes!",
  outro: "38 + 25 = 40 + 23. One pile gives 2, the other gets 2.",
  hint: "What one pile gets, the other pile gives.",
  tag: "changes_one_number_only",
  rounds: [
    { kind: "shift", a: 38, b: 25, fresh: false, trap: [35, 28], tag: "stops_before_the_ten" },
    { kind: "match", left: [19, 6], first: 20, trap: 6 },
    { kind: "shift", a: 47, b: 36, trap: [50, 36] },
    { kind: "match", left: [38, 25], first: 40, trap: 25 },
    { alt: [
      { kind: "match", left: [29, 14], first: 30, trap: 14 },
      { kind: "shift", a: 58, b: 27, trap: [60, 27] },
      { kind: "match", left: [48, 35], first: 50, trap: 35 }
    ] }
  ],
}));
