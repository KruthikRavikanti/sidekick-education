// Switchyard: Below Zero Line. Skill 6.NS.C.7-1. More means further right on the number line, below zero too.
// The known slip: −7 > −3 because 7 is more than 3.
Sidekick.game(Sidekick.shell({
  shell: "switchyard",
  title: "Switchyard: Below Zero Line",
  emoji: "🚇",
  premise: "Every train has a number and a home station. Write the rule on the switch, press Go and watch them run.",
  outro: "On the number line, bigger is always to the right. −3 is bigger than −7.",
  hint: "Picture the number line. Which trains stand to the right?",
  tag: "negative_order_flipped",
  rounds: [
    { trains: [-7, -5, -1, 2], gold: [-1, 2], signs: ["<", ">"], nums: [-3, 3], ans: [">", -3], trap: ["<", -3], win: "−1 and 2 stand to the right of −3. So they are more than −3." },
    { trains: [-9, -6, -4, 1], gold: [-9, -6], signs: ["<", ">"], nums: [-5, 5], ans: ["<", -5], trap: [">", -5], win: "−9 and −6 stand to the left of −5. So they are less.", why: "9 is more than 5, but −9 is less than −5. Look at the line." },
    { trains: [-8, -2, 0, 3], paint: ["<", -2], trap: [-2, 0], ask: "Which trains make this rule true? Paint them, then press Go.", win: "Only −8 is less than −2. And −2 is not less than itself.", why: "Less than −2 means to the left of −2. Where is 0?" },
    { trains: [-7, -4, -1, 3], gold: [3], pink: [-1], signs: [">", ">", "<"], nums: [0, -3, 5], ans: [">", 0, ">", -3], trap: [">", 0, "<", -3], ask: "Two switches! Send every train to its color.", win: "3 is above 0. Of the rest, only −1 is more than −3.", why: "The second switch gets −7, −4 and −1. Which one is more than −3?" },
    { alt: [
      { trains: [-2, -9, 4, -6], gold: [-9, -6], signs: ["<", ">", "="], nums: [-4, 4, -9], ans: ["<", -4], trap: [">", -4] },
      { trains: [-1.5, 2, -3, -0.5], gold: [2, -0.5], signs: ["<", ">", "="], nums: [-1, 1, -3], ans: [">", -1], trap: ["<", -1] },
      { trains: [-8, 1, -3, -5], gold: [1, -3], signs: ["<", ">", "="], nums: [-4, 4, -8], ans: [">", -4], trap: ["<", -4] },
    ] },
  ],
}));
