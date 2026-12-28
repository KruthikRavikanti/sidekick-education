// Snowball Roll: Find the Ten. Skill 1.OA.A.2-2. Look for a pair that makes 10 first.
// The known slip: always adding left to right.
Sidekick.game(Sidekick.shell({
  shell: "snowroll",
  title: "Snowball Roll: Find the Ten",
  emoji: "✨",
  sky: "rose",
  premise: "Roll two snowballs together. A pair that makes 10 turns to gold!",
  outro: "Look for two numbers that make 10. Add them first.",
  hint: "Which two numbers fill the ring? They make 10.",
  tag: "always_adds_left_to_right",
  rounds: [
    { kind: "pair", nums: [7, 5, 3] },
    { kind: "pair", nums: [2, 9, 8] },
    { kind: "pair", nums: [5, 6, 5] },
    { kind: "pair", nums: [4, 8, 6] },
    { alt: [
      { kind: "pair", nums: [1, 6, 9] },
      { kind: "pair", nums: [8, 7, 2] },
      { kind: "pair", nums: [3, 4, 7] }
    ] }
  ],
}));
