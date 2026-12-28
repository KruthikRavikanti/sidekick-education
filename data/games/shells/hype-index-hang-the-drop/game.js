// Hype Index: Hang the Drop. Skill 8.SP.A.1-1. Make a scatter plot for two variables.
// The known slip: joining the points like a line graph. Here the intern has tied all the laces together.
Sidekick.game(Sidekick.shell({
  shell: "hypeindex",
  title: "Hype Index: Hang the Drop",
  emoji: "👟",
  premise: "Hang every pair on the light wall at its hype and its price. Then see to the laces.",
  outro: "Each dot is one pair with two numbers. Dots stay separate. No lines between them.",
  hint: "Go along for the first number. Go up for the second. Then snip the laces.",
  tag: "connects_the_dots",
  tone: 0,
  rounds: [
    { plot: [[2, 30], [5, 50], [8, 90]] },
    { plot: [[1, 90], [3, 60], [5, 50], [8, 20]], x: ["day", 10, 1], hint: "Day goes along. Price goes up. The dots may fall. That is fine." },
    { plot: [[3, 20], [3, 70], [6, 40], [9, 80]], hint: "Two pairs can share a hype. Hang one right above the other." },
    { plot: [[0, 180], [2, 120], [6, 60], [9, 40]], x: ["day", 10, 1], y: ["stock", 200, 20], hint: "Day 0 sits right on the up line. Each line up is 20." },
    { alt: [
      { plot: [[1, 60], [2, 70], [3, 80], [5, 20]] },
      { plot: [[2, 80], [4, 80], [6, 30], [9, 10]], x: ["day", 10, 1] },
      { plot: [[0, 20], [4, 80], [7, 80], [8, 180]], y: ["stock", 200, 20] }
    ] }
  ],
}));
