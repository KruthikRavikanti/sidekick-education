// Hype Index: Call the Price. Skill 8.SP.A.3-1. Predict with the equation of a linear model.
// The known slip: putting the number in for the wrong variable.
Sidekick.game(Sidekick.shell({
  shell: "hypeindex",
  title: "Hype Index: Call the Price",
  emoji: "📣",
  premise: "The model knows what a pair will sell for. Drop the ticket in the right slot and build the number.",
  outro: "Put the number you know where it belongs. Then the equation gives you the other one.",
  hint: "Which one does the ticket tell you? Drop it in that slot. Then start, plus steps.",
  tag: "wrong_variable",
  tone: 5,
  rounds: [
    { call: [8, 55], hype: 3, x: ["hype", 5, 1], y: ["price", 100, 10, "$"] },
    { call: [6, 10], hype: 5, x: ["hours", 8, 1], y: ["fans", 60, 10], ask: "The doors have been open 5 hours. Predict the fans in line." },
    { call: [10, 40], price: 90, x: ["hype", 6, 1], y: ["price", 100, 10, "$"], hint: "This time you know the price. Build up from 40 until you reach it." },
    { call: [-6, 60], hype: 7, x: ["minutes", 10, 1], y: ["stock", 60, 10], ask: "It is 7 minutes after the drop. Predict the stock.", hint: "Each minute takes 6 away from the 60 at the start." },
    { alt: [
      { call: [2.5, 4], hype: 6, x: ["weeks", 8, 1], y: ["cm", 24, 4], ask: "The shop plant is 6 weeks old. Predict its height." },
      { call: [12, 20], hype: 4, x: ["hype", 6, 1], y: ["price", 100, 10, "$"] },
      { call: [-5, 50], price: 15, x: ["minutes", 10, 1], y: ["stock", 50, 10], ask: "Only 15 pairs are left. How many minutes is that?" }
    ] }
  ],
}));
