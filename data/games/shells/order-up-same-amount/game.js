// Order Up: Same Amount. Skill 3.NF.A.3-2.
// The same content as the template game "Match the Top Bar", played through the kitchen shell.
// The order names a fraction, the food is cut into smaller pieces, and the child makes the same amount hot.
// The guest then breathes fire as far as the dish was hot: only the same amount reaches the snack.
// Adding the same number to top and bottom is the known slip, so that amount is the one the game answers.
Sidekick.game(Sidekick.shell({
  shell: "kitchen",
  title: "Order Up: Same Amount",
  emoji: "🍽️",
  premise: "Every guest toasts a snack with hot breath! Make the same amount of the dish hot. No more, no less.",
  outro: "Equivalent fractions cover the same amount with a different number of pieces.",
  hint: "Look at the picture on the order. Cover the same amount, even though your pieces are smaller.",
  tag: "adds_same_to_top_and_bottom",
  rounds: [
    { order: [1, 2], parts: 4, ans: 2, trap: 3, why: "Three fourths is more than one half.", win: "Just right! One half is two fourths." },
    { order: [1, 3], parts: 6, ans: 2, trap: 4, why: "Four sixths is more than one third.", win: "Just right! One third is two sixths." },
    { order: [1, 2], parts: 8, ans: 4, trap: 7, why: "Seven eighths is nearly all of it. One half is less.", win: "Just right! One half is four eighths." },
    { order: [2, 3], parts: 6, ans: 4, trap: 5, why: "Five sixths is more than two thirds.", win: "Just right! Two thirds is four sixths." },
    { alt: [{ order: [3, 4], parts: 8, ans: 6, trap: 7 }, { order: [1, 2], parts: 6, ans: 3, trap: 5 }, { order: [1, 4], parts: 8, ans: 2, trap: 5 }] },
  ],
}));
