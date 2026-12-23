// Zip Line Rescue: How Long a Rope?. Skill 8.G.B.7-1.
// The Pythagorean theorem as a rescue rope: the tower and the ground are the legs, the zip line is the longest side, and the child dials how long the rope must be.
// The known slip: adding the two sides instead of their squares, so a 3 and 4 triangle gets a rope of 7
Sidekick.game(Sidekick.shell({
  shell: "zip",
  title: "Zip Line Rescue: How Long a Rope?",
  emoji: "🪢",
  premise: "A friend is stuck on the tower! Run a zip line from the top to the landing pad.",
  outro: "Tower × tower plus ground × ground makes rope × rope.",
  hint: "Square the tower. Square the ground. Add them. What number times itself makes that?",
  tag: "adds_the_sides",
  rounds: [
    { tower: 3, far: 4, trap: 7 },
    { tower: 6, far: 8, trap: 14 },
    { tower: 4, far: 3, trap: 7 },
    { tower: 5, far: 12, trap: 17 },
    { alt: [{ tower: 15, far: 8, trap: 23 }, { tower: 12, far: 5, trap: 17 }, { tower: 8, far: 15, trap: 23 }, { tower: 9, far: 12, trap: 21 }, { tower: 12, far: 9, trap: 21 }] }
  ],
}));
