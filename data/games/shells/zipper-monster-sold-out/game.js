// Zipper Monster: 12 Is Sold Out. Skill 5.NF.A.1-1. Find a common denominator, and rewrite both fractions with it.
// The known slip: only the smallest common bottom number is allowed.
Sidekick.game(Sidekick.shell({
  shell: "zippermonster",
  title: "Zipper Monster: 12 Is Sold Out",
  emoji: "🧥",
  premise: "Monsters need warm coats, but the zipper everybody wants is sold out. Is there another one that fits?",
  outro: "Every number that both bottoms go into works. The smallest is only one of them.",
  hint: "Count the panels on the left and on the right. Do both numbers go into the number of teeth?",
  tag: "only_the_smallest_common_bottom",
  place: "shop",
  rounds: [
    { kind: "coat", left: [2, 3], right: [1, 4], sold: 12, stock: [9, 24, 16], ask: "Buttons at {2/3} and {1/4}, please! The 12 zipper is sold out.", why: "12 is the smallest that fits, but 3 and 4 also go into 24!" },
    { kind: "coat", left: [1, 2], right: [3, 5], sold: 10, stock: [20, 15, 12], ask: "Buttons at {1/2} and {3/5}, please! The 10 zipper is sold out.", why: "10 is the smallest that fits, but 2 and 5 also go into 20!" },
    { kind: "coat", left: [1, 6], right: [3, 4], sold: 12, stock: [18, 36, 20, 24], ask: "Buttons at {1/6} and {3/4}, please! Two zippers here fit.", why: "12 is only the smallest. 6 and 4 also go into 24 and 36!" },
    { kind: "coat", left: [5, 6], right: [1, 3], sold: 6, stock: [9, 18, 12, 15], on: 18, ask: "Buttons at {5/6} and {1/3}, please! Zipp took 18 teeth. Can it stay?", why: "6 is only the smallest. 6 and 3 also go into 12 and 18!" },
    { alt: [
      { kind: "coat", left: [1, 3], right: [2, 5], sold: 15, stock: [25, 18, 30, 20], ask: "Buttons at {1/3} and {2/5}, please! The 15 zipper is sold out.", why: "15 is the smallest that fits, but 3 and 5 also go into 30!" },
      { kind: "coat", left: [1, 3], right: [3, 4], sold: 12, stock: [18, 20, 30, 16], none: true, tag: "fits_one_side_only", ask: "Buttons at {1/3} and {3/4}, please! The 12 zipper is sold out.", why: "One side is not enough! 3 and 4 must both go into it." },
      { kind: "coat", left: [5, 8], right: [3, 4], sold: 8, stock: [12, 16, 20, 18], ask: "Buttons at {5/8} and {3/4}, please! The 8 zipper is sold out.", why: "8 is the smallest that fits, but 8 and 4 also go into 16!" }
    ] }
  ],
  spares: [
    { kind: "coat", left: [1, 2], right: [2, 7], sold: 14, stock: [21, 16, 20, 28], ask: "Buttons at {1/2} and {2/7}, please! The 14 zipper is sold out.", why: "14 is the smallest that fits, but 2 and 7 also go into 28!" },
    { kind: "coat", left: [1, 4], right: [1, 6], sold: 12, stock: [18, 24, 20, 16], on: 18, ask: "Buttons at {1/4} and {1/6}, please! Zipp took 18 teeth. Can it stay?", why: "12 is the smallest that fits, but 4 and 6 also go into 24!" },
    { kind: "coat", left: [1, 2], right: [4, 5], sold: 10, stock: [15, 16, 12, 25], none: true, tag: "fits_one_side_only", ask: "Buttons at {1/2} and {4/5}, please! The 10 zipper is sold out.", why: "One side is not enough! 2 and 5 must both go into it." },
    { kind: "coat", left: [1, 2], right: [2, 3], sold: 6, stock: [8, 18, 9], ask: "Buttons at {1/2} and {2/3}, please! The 6 zipper is sold out.", why: "6 is the smallest that fits, but 2 and 3 also go into 18!" },
    { kind: "coat", left: [3, 4], right: [1, 2], sold: 4, stock: [6, 10, 8], ask: "Buttons at {3/4} and {1/2}, please! The 4 zipper is sold out.", why: "4 is the smallest that fits, but 4 and 2 also go into 8!" }
  ],
}));
