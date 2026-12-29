// Shrink Ray: The Zero Hen. Skill 5.NBT.A.2-1. 47 x 1,000: the digits move 3 places and 3 empty places get a 0.
// The known slip: adding zeros by habit (4,700, or 3.2 x 10 = 3.20).
Sidekick.game(Sidekick.shell({
  shell: "shrinkray", sky: "lemon",
  title: "Shrink Ray: The Zero Hen",
  emoji: "🔭",
  premise: "Lenses slide the digits. Henrietta the hen lays a 0 in every empty place. How many eggs?",
  outro: "Zeros fill the empty places. No empty place means no new zero.",
  hint: "Count the empty places between the last digit and the point.",
  tag: "adds_zeros_by_habit",
  rounds: [
    { hen: 47, times: 100, trap: 1 },
    { hen: 600, times: 100, trap: 1 },
    { hen: 3.2, times: 10, trap: 1, hint: "The 2 slides into the ones place. Is any place empty?" },
    { hen: 47, times: 1000, trap: 2 },
    { alt: [{ hen: 5.6, times: 100, trap: 2 }, { hen: 0.7, times: 1000, trap: 3 }, { hen: 80, times: 1000, trap: 2 }] },
  ],
}));
