// LED Wall: Use Every Panel. Skill 8.EE.A.2-2. The root is the side of the square, or the edge of the cube.
// The known slip: halving, or dividing by 3 for a cube.
Sidekick.game(Sidekick.shell({
  shell: "ledwall",
  title: "LED Wall: Use Every Panel",
  emoji: "🎤",
  premise: "The truck is full of panels and the doors open soon. Build one perfect square and leave nothing over.",
  outro: "The square root is the side of the square. The cube root is the edge of the cube.",
  hint: "Rows and columns are the same. Which number times itself gives all of them?",
  tag: "halves_the_square",
  rounds: [
    { panels: 16, trap: 8, ask: "A coffee shop has 16 panels for one square wall. How long is a side?" },
    { panels: 144, trap: 72, ask: "The arena sent 144 panels for one square. How long is a side?" },
    { cubes: 27, trap: 9, ask: "27 bass speakers in one solid cube. How long is an edge?", why: "Not 27 ÷ 3. Which number, used three times as a factor, makes 27?" },
    { cubes: 64, trap: 8, ask: "64 speakers this time. One solid cube. How long is an edge?", why: "8 × 8 is 64, but that is a flat square. A cube needs three of them." },
    { alt: [{ panels: 81, trap: 40, ask: "81 panels, one square wall. How long is a side?" }, { panels: 121, trap: 60, ask: "121 panels, one square wall. How long is a side?" }, { cubes: 125, trap: 11, ask: "125 speakers, one solid cube. How long is an edge?" }] },
  ],
}));
