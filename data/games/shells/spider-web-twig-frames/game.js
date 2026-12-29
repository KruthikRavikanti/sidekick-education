// Spider Web: Twig Frames. Skill GA-3-GSR.6.1-1. Parallel sides point the same way and stay the same distance apart. Perpendicular sides meet in a square corner.
// The known slip: thinking lines are only parallel when they go straight across.
Sidekick.game(Sidekick.shell({
  shell: "spiderweb",
  sky: "noon",
  title: "Spider Web: Twig Frames",
  emoji: "🌿",
  premise: "Dot needs strong frames. Carry the gold silk to find sides that match.",
  outro: "Parallel sides never get closer. Perpendicular sides make a square corner.",
  hint: "Carry it over and look. Does it lie flat on the side, or does it cross?",
  tag: "only_level_lines",
  rounds: [
    { side: "para", of: "door", gold: 3, trap: [0] },
    { side: "perp", asPerp: true, of: "rect", tilt: 0, gold: 0, trap: [2], teach: 2, hint: "The leaf stands square on the gold side. Which sides line up with it?" },
    { side: "para", of: "para", tilt: 20, gold: 1, trap: [0] },
    { side: "perp", asPerp: true, of: "rtrap", tilt: -25, gold: 3, trap: [0], hint: "The leaf stands square on the gold side. Find every side it lines up with." },
    { alt: [{ side: "para", of: "hexagon", tilt: 10, gold: 1, trap: [2] }, { side: "para", of: "rect", tilt: 35, gold: 1, trap: [0] }, { side: "perp", asPerp: true, of: "rtri", tilt: 40, gold: 2, trap: [0] }] }
  ],
}));
