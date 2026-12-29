// Quilt Shop: Mixed Patches. Skill 6.G.A.1-1.
// Right triangles as half a rectangle, mixed with slanted patches and other triangles, so the child has to decide each time whether the patch is base × height or half of it.
// The known slip: forgetting to halve a triangle (or halving a slanted patch)
Sidekick.game(Sidekick.shell({
  shell: "snip",
  title: "Quilt Shop: Mixed Patches",
  emoji: "✂️",
  premise: "Corners, slants and triangles for the dog's quilt, all mixed up. Which ones take only half?",
  outro: "Slanted patch: base × height. Triangle: half of that.",
  hint: "Is it a triangle? Then it is half. Find the straight-up height first.",
  tag: "forgets_to_halve",
  rounds: [
    { tri: [6, 2], peak: 0, trap: 12 },
    { para: [4, 3], lean: 4, side: 5, trap: 20 },
    { tri: [5, 4], peak: 3, side: 5, trap: 20 },
    { tri: [8, 3], peak: 0, trap: 24 },
    { alt: [{ para: [7, 4], lean: 3, side: 5, trap: 35 }, { tri: [6, 4], peak: 0, trap: 24 }, { tri: [9, 4], peak: 3, side: 5, trap: 36 }, { para: [6, 4], lean: 3, side: 5, trap: 12 }, { tri: [4, 6], peak: 0, trap: 24 }] }
  ],
}));
