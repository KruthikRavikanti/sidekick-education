// Shrink Ray: Which Door? Skill 5.NF.B.5-1. 5/4 x 20 is more than 20, 3/5 x 20 is less. No sum needed.
// The known slip: multiplying always makes it bigger.
Sidekick.game(Sidekick.shell({
  shell: "shrinkray", sky: "blue",
  title: "Shrink Ray: Which Door?",
  emoji: "🔭",
  premise: "Every pet has its own lens. Will it shrink, stay or grow? Send it to the right door!",
  outro: "Look at the fraction, not the sum. Less than 1 shrinks, more than 1 grows.",
  hint: "Is the top of the fraction smaller or bigger than the bottom?",
  tag: "multiplying_always_grows",
  rounds: [
    { size: 20, pets: [[5, 4], [3, 5]] },
    { size: 40, pets: [[3, 5], [4, 4], [3, 2]] },
    { size: 24, pets: [[7, 8], [9, 8], [2, 3]] },
    { size: 60, pets: [[6, 6], [11, 10], [9, 10]], hint: "11 tenths is a bit more than 1 whole." },
    { alt: [{ size: 35, pets: [[5, 7], [7, 5], [7, 7], [6, 7]] }, { size: 48, pets: [[9, 8], [3, 4], [8, 8], [5, 4]] }, { size: 50, pets: [[2, 5], [12, 12], [6, 5], [4, 5]] }] },
  ],
}));
