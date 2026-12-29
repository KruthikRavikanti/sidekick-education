// Candy Factory: Open a Case. Skill 2.NBT.B.7-2.
// Subtracting three-digit numbers with cases of 100, boxes of 10 and loose candies.
// Getting stuck at a zero (403 - 156) is the known slip: with no boxes to open, a case has to be opened first.
Sidekick.game(Sidekick.shell({
  shell: "candy",
  title: "Candy Factory: Open a Case",
  emoji: "🍭",
  premise: "Big orders today! A case is ten boxes, a box is ten candies. Sometimes a whole shelf is empty. Then tip out a bigger one.",
  outro: "When a place has zero, go one place further left. Open a hundred into ten tens, then a ten into ten ones.",
  hint: "No loose candies? Tip out a box. No boxes? Tip out a case first.",
  tag: "stuck_at_zero",
  rounds: [
    { take: [230, 70], why: "We opened a case, so one case is gone. Count what is still there!" },
    { take: [325, 150], why: "We opened a case, so one case is gone. Count what is still there!" },
    { take: [403, 156], why: "We opened a case, and then one of its boxes. Count what is still there!", hint: "No boxes to open! A case holds ten boxes. Tip it out first." },
    { take: [500, 238], why: "We opened a case, and then one of its boxes. Count what is still there!", hint: "Only cases! Tip one out to get boxes. Then tip out a box." },
    { alt: [{ take: [602, 347] }, { take: [704, 268] }, { take: [401, 173] }, { take: [300, 125] }, { take: [506, 289] }] },
  ],
}));
