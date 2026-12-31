// Flea Market: Tail Socks. Skill 4.MD.A.1-3. Conversion tables where the left side jumps: 1, 2, 4 feet are 12, 24, 48 inches.
// The slip: every new row gets just one more 12, without a look at the left side (12, 24, 36).
Sidekick.game(Sidekick.shell({
  shell: "fleamarket",
  title: "Flea Market: Tail Socks",
  emoji: "🧦",
  premise: "It is a cold day, and Granny Flea knits socks for tails. Read each row before you pull!",
  outro: "Read across each row: 4 feet is 4 times 12 inches. The left side can jump.",
  hint: "Look at the number on the left. How many times does the first row fit?",
  tag: "misses_the_jump_in_the_table",
  snow: true,
  rounds: [
    { kind: "socks", left: [1, 2, 4], unit: "ft", give: 2 },
    { kind: "socks", left: [1, 3, 5], unit: "yd", give: 1 },
    { kind: "socks", left: [1, 2, 5, 6], unit: "lb", give: 2 },
    { kind: "socks", left: [1, 2, 3, 6], unit: "ft", give: 2, mend: true, hint: "Read the left side of every row. Is it that many times 12?" },
    { alt: [
      { kind: "socks", left: [2, 4, 7], unit: "lb", give: 1 },
      { kind: "socks", left: [1, 4, 8], unit: "lb", give: 1 },
      { kind: "socks", left: [3, 5, 10], unit: "lb", give: 1 }
    ] }
  ],
  spares: [
    { kind: "socks", left: [1, 2, 5], unit: "ft", give: 2 },
    { kind: "socks", left: [2, 3, 6], unit: "ft", give: 2 },
    { kind: "socks", left: [1, 2, 3, 7], unit: "ft", give: 2, mend: true },
    { kind: "socks", left: [1, 4, 6], unit: "yd", give: 1 },
    { kind: "socks", left: [2, 6, 8], unit: "yd", give: 1 },
    { kind: "socks", left: [1, 2, 3, 8], unit: "lb", give: 2 },
    { kind: "socks", left: [1, 2, 4, 7], unit: "lb", give: 2 }
  ]
}));
