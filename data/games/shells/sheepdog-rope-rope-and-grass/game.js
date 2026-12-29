// Sheepdog Rope: Rope and Grass. Skill 4.MD.A.3-1. Round the outside is 2l + 2w. The squares inside are l × w.
// The known slip: mixes up the two formulas (30 for the area and 54 for the perimeter of a 9 by 6 pen).
Sidekick.game(Sidekick.shell({
  shell: "sheepdog",
  title: "Sheepdog Rope: Rope and Grass",
  emoji: "🪢",
  premise: "Each pen needs rope to go round and grass to fill it. Don't mix them up!",
  outro: "Rope goes round: add all four sides. Grass goes inside: long times wide.",
  hint: "Rope: add all four sides. Grass: long times wide.",
  tag: "formulas_swapped",
  sky: "sunset",
  hats: ["🧢", "🌻", "👑", "🎓", "🎩", "🎀"],
  rounds: [
    { pen: [5, 3], hint: "Rope: 5 + 3 + 5 + 3. Grass: 3 rows of 5." },
    { pen: [9, 6], hint: "Rope: 9 + 6 + 9 + 6. Grass: 6 rows of 9." },
    { pen: [7, 7], unit: "meters", hint: "A square pen has four sides of 7." },
    { pen: [12, 5], unit: "meters", hint: "12 + 5 is half of the way round." },
    { alt: [{ pen: [8, 4] }, { pen: [10, 6], unit: "meters" }, { pen: [11, 3] }] },
  ],
}));
