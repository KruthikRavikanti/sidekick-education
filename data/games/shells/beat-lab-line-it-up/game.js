// Beat Lab: Line It Up. Skill 6.RP.A.1-3. Tape diagrams and double number lines for a ratio.
// The known slip: boxes of different sizes, or two lines whose pairs do not line up.
Sidekick.game(Sidekick.shell({
  shell: "beatlab",
  title: "Beat Lab: Line It Up",
  emoji: "🎚️",
  premise: "Two tapes, one song. Every box must be the same length, or the drummers drift apart.",
  outro: "In a ratio picture every box means the same amount, and equal pairs line up.",
  hints: ["One box means the same amount on both tapes.", "Find one group first. Then repeat it."],
  tag: "unequal_boxes",
  rounds: [
    { kind: "tape", a: 2, b: 3 },
    { kind: "fill", a: 3, b: 2, total: 12, chips: [11, 8, 6, 2], trap: 11 },
    { kind: "line", a: 3, b: 2, to: 12, chips: [11, 6, 8, 9], hint: "Slide the snare line until 2 sits right under 3." },
    { kind: "tape", a: 4, b: 1 },
    { alt: [{ kind: "line", a: 2, b: 1, to: 10, chips: [9, 5, 20, 8] }, { kind: "fill", a: 2, b: 5, total: 6, chips: [9, 15, 10, 3], trap: 9 }, { kind: "line", a: 5, b: 2, to: 10, chips: [7, 4, 2, 5] }] }
  ],
}));
