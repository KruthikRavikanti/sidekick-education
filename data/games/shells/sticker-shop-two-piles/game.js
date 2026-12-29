// Sticker Shop: Two Piles. Skill 4.NBT.B.5-3.
// Partial products: one row holds the strips for all cows (cows x tens), one the singles (cows x ones), and the two join.
// Multiplying only the tens (4 x 23 as 80 + 3) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "stickers",
  title: "Sticker Shop: Two Piles",
  emoji: "🌈",
  premise: "The cows lost their spots! Pull out one row of strips and one row of singles. Then the two rows join.",
  outro: "Two rows, then join them. 80 and 12 make 92.",
  hint: "How many strips on one cow? Pull out that many for every cow. Then the singles.",
  tag: "times_one_part_only",
  rounds: [
    { sheets: [3, 14], parts: true, trap: 34 },
    { sheets: [4, 23], parts: true, trap: 83 },
    { sheets: [5, 24], parts: true, trap: 104 },
    { sheets: [3, 46], parts: true, trap: 126 },
    { alt: [{ sheets: [4, 35], parts: true, trap: 125 }, { sheets: [6, 13], parts: true, trap: 63 }, { sheets: [2, 48], parts: true, trap: 88 }, { sheets: [5, 32], parts: true, trap: 152 }, { sheets: [4, 25], parts: true, trap: 85 }] },
  ],
}));
