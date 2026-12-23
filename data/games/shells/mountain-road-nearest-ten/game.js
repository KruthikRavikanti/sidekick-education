// Mountain Road: Nearest Ten. Skill 3.NBT.A.1-2.
// Rounding to the nearest ten, played as guessing which valley a parked car rolls to.
// Always rounding down (47 rolls to "40") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "hills",
  title: "Mountain Road: Nearest Ten",
  emoji: "⛰️",
  premise: "The car is parked on a hill. Let go of the brake! Where will it roll?",
  outro: "Past the hilltop, it rolls forward.",
  hint: "Where is the hilltop? Is the car before it or past it?",
  tag: "always_rounds_down",
  rounds: [
    { roll: 47, trap: 40 },
    { roll: 23, trap: 30 },
    { roll: 65, trap: 60 },
    { roll: 86, trap: 80 },
    { alt: [{ roll: 38, trap: 30 }, { roll: 75, trap: 70 }, { roll: 52, trap: 60 }, { roll: 94, trap: 100 }, { roll: 17, trap: 10 }] },
  ],
}));
