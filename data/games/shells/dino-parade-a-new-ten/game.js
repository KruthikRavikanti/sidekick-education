// Dino Parade: A New Ten. Skill K.CC.A.1-2. Count by ones from 20 to 100, over every new ten.
// The known slip: 29, then "twenty-ten". On the wheels that is a 2 and a 10.
Sidekick.game(Sidekick.shell({
  shell: "dinoparade",
  title: "Dino Parade: A New Ten",
  emoji: "🥚",
  premise: "Turn two number wheels and hatch the next dino. After 9 ones comes a brand new ten!",
  outro: "29, 30! 39, 40! Every new ten starts with a clunk.",
  hint: "Turn the ones wheel. When it shows 10, push the tens wheel once.",
  tag: "stuck_at_the_new_ten",
  place: "dusk",
  rounds: [
    { drum: 28, n: 3, trap: ["29", "210", "211"] },
    { drum: 38, n: 3, trap: ["39", "310", "311"] },
    { drum: 59, n: 3, trap: ["510", "511", "512"] },
    { drum: 98, n: 2, trap: ["99", "910"] },
    { alt: [
      { drum: 48, n: 3, trap: ["49", "410", "411"] },
      { drum: 68, n: 3, trap: ["69", "610", "611"] },
      { drum: 88, n: 3, trap: ["89", "810", "811"] }
    ] }
  ],
}));
