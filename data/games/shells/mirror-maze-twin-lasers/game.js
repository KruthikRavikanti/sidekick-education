// Mirror Maze: Twin Lasers. Skill 4.G.A.1-3.
// Parallel and perpendicular lines: one laser crosses the hall at a fixed lean and the child turns a second one, 15 degrees a tap, until the two are parallel or perpendicular.
// The known slip: stopping when the lasers only look about right
Sidekick.game(Sidekick.shell({
  shell: "mirror",
  title: "Mirror Maze: Twin Lasers",
  emoji: "⭐",
  premise: "Cubby's wagon only rolls when both rails lean the same way. Turn the second one until they do!",
  outro: "Parallel lines never cross. Perpendicular lines make square corners.",
  hint: "Parallel rails lean exactly the same way. Match the lean.",
  tag: "close_enough_lean",
  rounds: [
    { beam: "parallel", fixed: 30, trap: 45 },
    { beam: "perp", fixed: 0, trap: 0, hint: "A square corner is a quarter turn, like the corner of a page." },
    { beam: "parallel", fixed: 120, trap: 60 },
    { beam: "perp", fixed: 45, trap: 45, hint: "Turn a quarter turn away from the orange beam." },
    { alt: [{ beam: "parallel", fixed: 150, trap: 30 }, { beam: "perp", fixed: 60, trap: 120 }, { beam: "parallel", fixed: 75, trap: 105 }, { beam: "perp", fixed: 105, trap: 30 }] },
  ],
}));
