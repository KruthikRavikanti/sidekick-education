// Rocket Fuel: Ten Tens. Skill 2.NBT.A.1-1.
// Ten tens are one hundred: the tens tank holds 9 and mission control adds or takes out one ten, so the child has to predict the roll-over on the gauges before the pump shows it.
// The known slip: leaving ten tens in the tens place instead of trading them for one hundred
Sidekick.game(Sidekick.shell({
  shell: "rocket",
  title: "Rocket Fuel: Ten Tens",
  emoji: "🚀",
  premise: "The tens tank is nearly full. One more ten is coming. What will the tanks read?",
  outro: "Ten tens are one hundred.",
  hint: "The tens tank holds nine at most. What happens when the tenth ten goes in?",
  tag: "does_not_trade_ten_tens",
  rounds: [
    { boost: [190, 10], say: "The tens tank holds 9 tens. Mission control adds ONE more ten. Set each gauge to what its tank will read.", why: "Ten tens are too many for one tank. They drain into ONE cell of the hundreds tank." },
    { boost: [290, 10] },
    { boost: [400, -10] },
    { boost: [590, 10] },
    { alt: [{ boost: [390, 10] }, { boost: [800, -10] }, { boost: [690, 10] }, { boost: [200, -10] }, { boost: [790, 10] }] }
  ],
}));
