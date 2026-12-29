// Mystery Lunchbox: Open the Boxes. Skill 6.EE.A.2-3.
// Evaluating an expression as opening lunchboxes: 3x + 2 is three boxes and two loose treats, each box holds x. The child seats one gull for every treat on ropes of ten, then the boxes pop open and feed them.
// The known slip: reading 3x with x = 4 as the number 34
Sidekick.game(Sidekick.shell({
  shell: "lunchbox",
  title: "Mystery Lunchbox: Open the Boxes",
  emoji: "🎁",
  premise: "Every lunchbox hides the same number of treats. We call it x. Seat one gull for every treat!",
  outro: "3x means 3 boxes of x. That is 3 times x.",
  hint: "How many boxes? How many in each one? Then add the loose ones.",
  tag: "reads_3x_as_digits",
  rounds: [
    { boxes: 3, loose: 0, x: 4, trap: 34 },
    { boxes: 2, loose: 3, x: 5, trap: 28 },
    { boxes: 4, loose: 1, x: 3, trap: 44 },
    { boxes: 3, loose: 2, x: 6, trap: 38 },
    { alt: [{ boxes: 5, loose: 3, x: 2, trap: 55 }, { boxes: 2, loose: 4, x: 7, trap: 31 }, { boxes: 3, loose: 5, x: 3, trap: 38 }, { boxes: 4, loose: 2, x: 5, trap: 47 }] }
  ],
}));
