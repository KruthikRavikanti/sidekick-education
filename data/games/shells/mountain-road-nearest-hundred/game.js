// Mountain Road: Nearest Hundred. Skill 3.NBT.A.1-1.
// Rounding to the nearest hundred, played as guessing which valley a parked car rolls to.
// Rounding down at or past halfway (350 rolls to "300") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "hills",
  title: "Mountain Road: Nearest Hundred",
  emoji: "⛰️",
  premise: "Bigger hills, muddy valleys at the hundreds! Put the hay where the car will roll.",
  outro: "Find the two hundreds. Which is closer?",
  hint: "The hilltop is halfway, at the 50. Which side is the car on?",
  tag: "rounds_down_past_halfway",
  rounds: [
    { roll: 280, to: 100, trap: 200 },
    { roll: 430, to: 100, trap: 500 },
    { roll: 350, to: 100, trap: 300 },
    { roll: 762, to: 100, trap: 700 },
    { alt: [{ roll: 549, to: 100, trap: 600 }, { roll: 651, to: 100, trap: 600 }, { roll: 250, to: 100, trap: 200 }, { roll: 875, to: 100, trap: 800 }] },
  ],
}));
