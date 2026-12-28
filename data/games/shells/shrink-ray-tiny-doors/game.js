// Shrink Ray: Tiny Doors. Skill 4.NBT.A.1-2. 700 ÷ 70 = 10: one place to the right is 10 times smaller.
// The known slip: 100, or no idea how the division and the places belong together.
Sidekick.game(Sidekick.shell({
  shell: "shrinkray", sky: "teal",
  title: "Shrink Ray: Tiny Doors",
  emoji: "🔭",
  premise: "Too big for the door! Load the ray with lenses, zap, and see if it fits.",
  outro: "700 ÷ 70 is 10: one place to the right is 10 times smaller.",
  hint: "How many places does the digit slide to the right?",
  tag: "cannot_tie_division_to_places",
  rounds: [
    { door: [700, 70], trap: 2 },
    { door: [5000, 500], trap: 2 },
    { door: [8000, 80], trap: 1, hint: "8,000 to 800 is one step. And 800 to 80?" },
    { door: [40, 4], trap: 2 },
    { alt: [{ door: [9000, 90], trap: 1 }, { door: [30000, 30], trap: 2 }, { door: [6000, 6], trap: 2 }] },
  ],
}));
