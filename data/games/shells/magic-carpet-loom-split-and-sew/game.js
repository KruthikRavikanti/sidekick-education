// Magic Carpet Loom: Split and Sew. Skill 3.MD.C.7-3. A big rectangle is two easy rectangles, and the total stays the same.
// The known slip: adds only the leftover side (20 + 2 for 4 × 7), so the second part is not a whole rectangle.
Sidekick.game(Sidekick.shell({
  shell: "carpetloom",
  title: "Magic Carpet Loom: Split and Sew",
  emoji: "🧶",
  premise: "Lulu the llama weaves flying carpets. Snip them, sew them, and fill every seat!",
  outro: "Split a hard rectangle into two easy ones. Then add both parts.",
  hint: "Both parts are rectangles. Count every square in each one.",
  tag: "adds_only_the_side",
  rounds: [
    { patch: [7, 4], have: 5, trap: [2, 1], first: "This carpet is 4 tall and 7 wide. Weave the missing part!" },
    { cut: [8, 6], at: 5, trap: 33, hint: "Cut after 5. Fives are easy to count!" },
    { patch: [6, 8], have: 5, side: "bottom", trap: [1, 3], first: "8 × 6 is 5 × 6 and what more? Weave it!", hint: "5 rows are done. How many more rows make 8?" },
    { cut: [9, 7], at: 5, trap: 39, hint: "7 × 5 and 7 × 4. Find both, then add." },
    { alt: [{ cut: [7, 8], at: 5, trap: 42 }, { cut: [9, 6], at: 5, trap: 34 }, { cut: [8, 7], at: 5, trap: 38 }] },
  ],
}));
