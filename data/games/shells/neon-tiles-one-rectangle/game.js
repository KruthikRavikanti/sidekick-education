// Neon Tiles: One Rectangle. Skill 7.EE.A.1-3. 6x + 9 is a rectangle 3 tall and 2x + 3 wide.
// The known slip: factoring one term only, 3(2x + 9).
Sidekick.game(Sidekick.shell({
  shell: "neontiles",
  title: "Neon Tiles: One Rectangle",
  emoji: "🟦",
  premise: "Fold the bars, fold the squares, and lock them into one glowing rectangle. Gary never got this far.",
  outro: "The height is the shared factor. The top edge is what goes in the brackets.",
  hints: ["Both blocks need the same number of rows.", "Try the biggest number that goes into both."],
  tag: "factored_one_term",
  rounds: [
    { rect: [6, 9], trap: [3, 1] },
    { rect: [8, -12], trap: [4, 1] },
    { rect: [12, 18], trap: [3, 3] },
    { rect: [10, 5], trap: [5, 1], win: "10x + 5 = 5(2x + 1). One square in every row, so the 1 stays." },
    { alt: [{ rect: [15, 10], trap: [5, 1] }, { rect: [14, -21], trap: [7, 1] }, { rect: [12, -8], trap: [4, 1] }] }
  ],
}));
