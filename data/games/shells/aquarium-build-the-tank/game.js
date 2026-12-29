// Aquarium: Build the Tank. Skill 5.MD.C.5-1.
// Volume: a tank holds wide x deep x tall cubes. The child pulls a glass tank wide, deep and tall, and one friend moves into every cube.
// Adding the three sides (5 + 4 + 3 for 12) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "tank",
  title: "Aquarium: Build the Tank",
  emoji: "🐟",
  premise: "A whole family moves in! Pull a glass tank to size: one cube for everybody.",
  outro: "Wide times deep times tall. That is how many cubes a tank holds.",
  hint: "Count the cubes in the bottom layer. Then times how many layers tall.",
  tag: "adds_the_sides",
  rounds: [
    { room: 8, trap: [4, 2, 2] },
    { room: 12, trap: [5, 4, 3] },
    { room: 10, trap: [5, 3, 2] },
    { room: 24, tall: 2, trap: [4, 3, 3] },
    { alt: [{ room: 12, tall: 3, trap: [5, 4, 3] }, { room: 18, tall: 2, trap: [3, 3, 3] }, { room: 20, tall: 2, trap: [5, 4, 2] }, { room: 16, tall: 4, trap: [4, 4, 4] }] },
  ],
}));
