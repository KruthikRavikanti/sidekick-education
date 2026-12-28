// Mural Wall: Square Corners. Skill 8.G.B.6-2. The converse: if the two small squares add up to the big one, the corner is a right angle.
// The known slip: calling 4, 5, 6 a right triangle because the numbers are in order.
Sidekick.game(Sidekick.shell({
  shell: "muralwall",
  title: "Mural Wall: Square Corners",
  emoji: "📐",
  premise: "A crooked frame ruins a mural. Use three numbers to tell if a corner is really square.",
  outro: "No angle tool needed. Three sides are enough to test a corner.",
  hint: "Square the two short sides and add. Compare with the long side squared.",
  tag: "converse_on_non_right",
  rounds: [
    { third: [6, 8], trap: 9, hint: "36 and 64 make 100. Which number times itself is 100?" },
    { sort: [[4, 5, 6], [5, 12, 13], [8, 15, 17], [6, 7, 8]], trap: [0, 3], hint: "Try 4, 5, 6: 16 + 25 is 41, but 6 × 6 is 36." },
    { poles: [4, 5, 6, 8, 10], trap: [4, 5, 6], hint: "The squares are 16, 25, 36, 64 and 100. Which two add up to a third?" },
    { sort: [[9, 12, 15], [7, 8, 11], [9, 10, 11], [7, 24, 25]], trap: [1, 2], why: "Close to square is not square. 49 + 64 is 113, but 11 × 11 is 121.", hint: "Do not trust your eyes. Test the numbers." },
    { alt: [
      { poles: [5, 7, 12, 13, 14], trap: [12, 13, 14] },
      { poles: [7, 8, 9, 15, 17], trap: [7, 8, 9] },
      { poles: [9, 10, 11, 12, 15], trap: [9, 10, 11] }
    ] }
  ],
}));
