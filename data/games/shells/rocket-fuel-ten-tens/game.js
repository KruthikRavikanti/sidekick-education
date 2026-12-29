// Rocket Fuel: Ten Tens. Skill 2.NBT.A.1-1.
// Ten tens are one hundred: the child pulls bars of ten into a tank that has room for ten, and pushes the full pile over. It closes up into one hundred of the very same size.
// The other way round a hundred opens into ten tens, because Gulp the moon worm wants just one of them.
// The known slip: leaving ten tens in the tens place instead of trading them for one hundred. A window has room for one digit, so the rocket gets the hiccups.
Sidekick.game(Sidekick.shell({
  shell: "rocket",
  title: "Rocket Fuel: Ten Tens",
  emoji: "🚀",
  premise: "A sleepy rocket needs fuel. Pull the tens into the tank and push ten of them over!",
  outro: "Ten tens are one hundred.",
  hint: "Count the tens in the tank. Ten of them are 1 hundred.",
  tag: "does_not_trade_ten_tens",
  rounds: [
    { boost: [190, 10] },
    { tens: 14, hint: "The tank has room for ten. Push the ten over, then load the rest." },
    { boost: [590, 10] },
    { boost: [400, -10], hint: "There are no loose tens. Open a hundred: it is ten tens." },
    { alt: [{ tens: 13 }, { boost: [800, -10] }, { boost: [390, 10] }, { tens: 16 }, { boost: [200, -10] }, { boost: [790, 10] }] }
  ],
}));
