// Ferry Dock: The Spyglass. Skill 5.NBT.B.6-1. 1,944 ÷ 24: 80 boats, and 24 left is one more boat.
// The known slip: stopping at 8 r 24, or guessing digit by digit.
Sidekick.game(Sidekick.shell({
  shell: "ferrydock", sky: "mist",
  title: "Ferry Dock: The Spyglass",
  emoji: "⛴️",
  premise: "Big boats, big numbers! Pull the rope along the pier, then zoom in on what is left.",
  outro: "Guess the tens first. Then look closely at what is left.",
  hint: "10 boats take ten times as many cars. How often does that fit?",
  tag: "stops_with_a_boat_left",
  rounds: [
    { cars: 1944, scope: 24, trap: 80 },
    { cars: 3072, scope: 12, trap: 250, hint: "10 boats of 12 take 120 cars. 3,072 is about 25 of those." },
    { cars: 1575, scope: 35, trap: 40, hint: "Four times 350 is 1,400. How many cars are left?" },
    { cars: 2160, scope: 36, trap: 6, why: "6 boats take only 216 cars. The 6 means 6 tens!", hint: "10 boats of 36 take 360 cars." },
    { alt: [{ cars: 2208, scope: 32, trap: 60 }, { cars: 1512, scope: 28, trap: 50 }, { cars: 2232, scope: 31, trap: 70 }] },
  ],
}));
