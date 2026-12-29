// Chocolate Bar: Part of a Part. Skill 5.NF.B.4-1.
// A fraction of a fraction (2/3 of 3/4 is 6 of 12 pieces), played by cutting pieces across a chocolate bar that is only partly yours.
// Cutting by the other fraction's bottom number (2/3 of 3/4: four pieces) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "choco",
  title: "Chocolate Bar: Part of a Part",
  emoji: "🍫",
  premise: "Make your own chocolate! Only part of the bar is yours. Share a part of your part.",
  outro: "A part of a part: multiply the tops, multiply the bottoms. Count the little squares!",
  hint: "How much of YOUR part do they want? Cut as many pieces as that bottom number.",
  tag: "uses_the_other_bottom_number",
  rounds: [
    { of: [[1, 2], [2, 3]], trap: [3, 1] },
    { of: [[2, 3], [3, 4]], trap: [4, 2] },
    { of: [[1, 3], [1, 2]], trap: [2, 1] },
    { of: [[3, 4], [2, 5]], trap: [5, 3] },
    { alt: [{ of: [[2, 3], [4, 5]], trap: [5, 2] }, { of: [[3, 4], [1, 3]], trap: [3, 2] }, { of: [[2, 5], [1, 2]], trap: [2, 1] }, { of: [[1, 4], [2, 3]], trap: [3, 1] }] },
  ],
}));
