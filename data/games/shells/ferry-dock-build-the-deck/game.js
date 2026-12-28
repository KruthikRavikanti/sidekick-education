// Ferry Dock: Build the Deck. Skill 5.NBT.B.6-2. 672 ÷ 16 as an area: 16 × 40 = 640 and 16 × 2 = 32.
// The known slip: the steps mean nothing, so the 4 in 42 is read as 4, not 40.
Sidekick.game(Sidekick.shell({
  shell: "ferrydock", sky: "night",
  title: "Ferry Dock: Build the Deck",
  emoji: "⛴️",
  premise: "Build a deck just wide enough for every car. First the tens part, then the ones part!",
  outro: "A tens part and a ones part add up to the whole deck.",
  hint: "Pull the orange part first. How many tens fit?",
  tag: "cannot_link_steps_to_model",
  rounds: [
    { cars: 384, deck: 12, trap: 5 },
    { cars: 672, deck: 16, trap: 6, hint: "16 × 40 is 640. How many cars are still waiting?" },
    { cars: 875, deck: 25, trap: 8, hint: "25 × 30 is 750. How many cars are still waiting?" },
    { cars: 1035, deck: 23, trap: 9, hint: "23 × 40 is 920. Now the ones part." },
    { alt: [{ cars: 928, deck: 16, trap: 13 }, { cars: 714, deck: 17, trap: 6 }, { cars: 806, deck: 26, trap: 4 }] },
  ],
}));
