// Magic Carpet Loom: Four Pieces. Skill 4.NBT.B.5-2. 24 × 36 is four rectangles: tens by tens, tens by ones, ones by tens, ones by ones.
// The known slip: only tens times tens and ones times ones (815 for 23 × 45).
Sidekick.game(Sidekick.shell({
  shell: "carpetloom",
  title: "Magic Carpet Loom: Four Pieces",
  emoji: "🧵",
  premise: "A giant carpet is cut at the tens, so it has four pieces. Every piece needs the right ball of yarn!",
  outro: "Tens and ones make four pieces. Add all four!",
  hint: "Each piece is its own rectangle. Multiply its two sides.",
  tag: "two_partial_products_only",
  sky: "dusk",
  rounds: [
    { four: [14, 23], decoys: [20, 8], hint: "10 rows of 20 is 200. Now try 10 rows of 3." },
    { four: [24, 36], decoys: [60, 12], hint: "20 × 30 is 2 × 3 with two zeros: 600." },
    { four: [28, 37], decoys: [14, 60], hint: "7 is ones, so 20 × 7 goes in the narrow piece." },
    { four: [23, 45], decoys: [80, 12], hint: "The thin pieces are easy to miss: 20 × 5 and 3 × 40." },
    { alt: [{ four: [26, 18], decoys: [16, 6] }, { four: [25, 34], decoys: [60, 8] }, { four: [27, 46], decoys: [80, 12] }] },
  ],
}));
