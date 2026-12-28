// Candy Factory: Open a Case. Skill 2.NBT.B.7-2.
// Subtracting three-digit numbers with cases of 100, boxes of 10 and loose candies.
// Getting stuck at a zero (403 - 156) is the known slip: with no boxes to open, a case has to be opened first.
Sidekick.game(Sidekick.shell({
  shell: "candy",
  title: "Candy Factory: Open a Case",
  emoji: "🍭",
  premise: "Big orders today. There are cases of 100, boxes of 10 and loose candies. Sometimes a whole shelf is empty.",
  outro: "When a place has zero, go one place further left. Open a hundred into ten tens, then a ten into ten ones.",
  hint: "Bag not full? Open a box. No boxes? Open a case first, then one of its boxes.",
  tag: "stuck_at_zero",
  rounds: [
    { take: [230, 70], why: "There are not enough boxes. Open a case into 10 boxes first, then count what is left." },
    { take: [325, 150], why: "There are not enough boxes. Open a case into 10 boxes first, then count what is left." },
    { take: [403, 156], why: "Not enough loose candies, and no boxes to open! Open a case first, then open a box.", hint: "There are no boxes to open. A case holds ten boxes. Open a case, then open one of its boxes." },
    { take: [500, 238], why: "No loose candies, and no boxes to open! Open a case first, then open a box.", hint: "Nothing but cases. Open a case to get boxes, then open a box to get loose candies." },
    { alt: [{ take: [602, 347] }, { take: [704, 268] }, { take: [401, 173] }, { take: [300, 125] }, { take: [506, 289] }] },
  ],
}));
