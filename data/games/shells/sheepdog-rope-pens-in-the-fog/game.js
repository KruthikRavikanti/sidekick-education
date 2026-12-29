// Sheepdog Rope: Pens in the Fog. Skill 4.MD.A.3-2. One side is known. The clue is the grass inside or the rope round it, so choose the right rule.
// The known slip: uses the wrong formula (treats 48 squares of grass like 48 of rope).
Sidekick.game(Sidekick.shell({
  shell: "sheepdog",
  title: "Sheepdog Rope: Pens in the Fog",
  emoji: "🌫️",
  premise: "Fog hides one side of every pen. Use the clue, rope or grass, to find it!",
  outro: "Grass clue: divide. Rope clue: take away both sides, then split.",
  hint: "Is the clue rope or grass? Rope goes round. Grass is inside.",
  tag: "wrong_formula",
  sky: "fog",
  hats: ["👑", "🎓", "🌻", "🎩", "🎀", "🧢"],
  rounds: [
    { long: 6, grass: 24, trap: 6, hint: "6 times what is 24?", why: "Grass is inside, so think: 6 times what is 24?" },
    { long: 8, rope: 24, trap: 3, hint: "Two sides of 8 use up 16. Split what is left." },
    { long: 8, grass: 48, trap: 16, hint: "Count rows of 8 until you reach 48." },
    { long: 9, rope: 36, trap: 4, hint: "9 and 9 use up 18. The rest is for two sides." },
    { alt: [{ long: 8, grass: 40, trap: 12 }, { long: 10, rope: 30, trap: 3 }, { long: 9, grass: 36, trap: 9 }] },
  ],
}));
