// Snowball Roll: Twin Snowmen. Skill 1.OA.B.3-2. Group addends to make tens, 2 + 6 + 4 = 2 + 10.
// The known slip: thinking the numbers must be added in the written order.
Sidekick.game(Sidekick.shell({
  shell: "snowroll",
  title: "Snowball Roll: Twin Snowmen",
  emoji: "☃️",
  sky: "blue",
  premise: "This snowman has three balls. Build his twin with only two!",
  outro: "2 + 6 + 4 is the same as 2 + 10. Group the numbers any way you like.",
  hint: "Which two balls make 10? Roll them as one big ball.",
  tag: "must_add_in_written_order",
  rounds: [
    { kind: "same", nums: [2, 6, 4], keep: 2, trap: 8 },
    { kind: "same", nums: [5, 7, 5], keep: 7, trap: 12 },
    { kind: "same", nums: [8, 2, 6], keep: 10, trap: 8 },
    { kind: "same", nums: [3, 9, 1], keep: 3, trap: 12 },
    { alt: [
      { kind: "same", nums: [6, 8, 4], keep: 8, trap: 14 },
      { kind: "same", nums: [9, 5, 1], keep: 10, trap: 6 },
      { kind: "same", nums: [7, 6, 3], keep: 10, trap: 9 }
    ] }
  ],
}));
