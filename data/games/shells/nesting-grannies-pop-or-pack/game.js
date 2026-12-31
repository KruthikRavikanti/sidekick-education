// Nesting Grannies: Pop or Pack. Skill 4.OA.C.5-3. In and out tables: forward multiply, backward divide.
// The mistake: input and output are swapped, so the rule runs the wrong way: 12 out with × 3 becomes 36 in.
Sidekick.game(Sidekick.shell({
  shell: "nestinggrannies",
  title: "Nesting Grannies: Pop or Pack",
  emoji: "🫖",
  premise: "Big grannies go in, little grannies come out. Someone lost numbers from the guest list!",
  outro: "From in to out, use the rule. From out to in, go backward.",
  hint: "Look at the table. Is your number under in or under out?",
  tag: "input_output_swapped",
  rounds: [
    { table: 3, show: [2, 6], out: 12, hint: "12 stands under out. They popped already, so pack them up." },
    { table: 2, show: [5, 10], in: 8, hint: "8 stands under in. They have not popped yet." },
    { table: 4, show: [3, 12], out: 20, hint: "20 came out. Every 4 of them came from one big granny." },
    { kind: "both", table: 3, show: [4, 12], in: 6, out: 24, hint: "Touch a line in the table to work on it. Is it in or out?" },
    { alt: [{ kind: "both", table: 4, show: [2, 8], in: 5, out: 24 }, { kind: "both", table: 2, show: [3, 6], in: 7, out: 22 }, { kind: "both", table: 3, show: [5, 15], in: 8, out: 21 }] },
  ],
  spares: [
    { table: 5, show: [2, 10], out: 15 },
    { table: 2, show: [4, 8], out: 18 },
    { table: 3, show: [3, 9], in: 12 },
    { table: 4, show: [5, 20], in: 8 },
    { kind: "both", table: 2, show: [6, 12], in: 9, out: 26 },
    { kind: "both", table: 3, show: [2, 6], in: 4, out: 27 },
  ],
}));
