// Sticker Shop: Two Piles. Skill 4.NBT.B.5-3.
// Partial products: the strips pile is sheets x tens, the singles pile is sheets x ones, and the two join.
// Multiplying only the tens (4 x 23 as 80 + 3) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "stickers",
  title: "Sticker Shop: Two Piles",
  emoji: "🌈",
  premise: "Make a pile of strips and a pile of singles for all the sheets!",
  outro: "Two piles, then join them. 80 and 12 make 92.",
  hint: "How many strips on one sheet? Add them for every sheet. Then do the singles.",
  tag: "times_one_part_only",
  rounds: [
    { sheets: [3, 14], parts: true, trap: 34 },
    { sheets: [4, 23], parts: true, trap: 83 },
    { sheets: [5, 24], parts: true, trap: 104 },
    { sheets: [3, 46], parts: true, trap: 126 },
    { alt: [{ sheets: [4, 35], parts: true, trap: 125 }, { sheets: [6, 13], parts: true, trap: 63 }, { sheets: [2, 48], parts: true, trap: 88 }, { sheets: [5, 32], parts: true, trap: 152 }, { sheets: [4, 25], parts: true, trap: 85 }] },
  ],
}));
