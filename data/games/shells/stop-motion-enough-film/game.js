// Stop Motion: Enough Film. Skill 5.NF.B.7-2. A whole number divided by a unit fraction: 4 ÷ 1/2 = 8.
// The known slip: dividing 4 by 2.
Sidekick.game(Sidekick.shell({
  shell: "stopmotion",
  title: "Stop Motion: Enough Film",
  emoji: "🎞️",
  premise: "Lump takes tiny steps. Pull out enough film so the camera never runs out!",
  outro: "Small steps need a lot of film. 4 ÷ 1/2 asks: how many halves fit in 4?",
  hint: "How many steps fit on one tile? Now do that for every tile.",
  tag: "divides_by_denominator",
  rounds: [
    { tiles: 4, step: 2, trap: 2, goal: "🧦" },
    { tiles: 3, step: 3, trap: 1, goal: "🎩" },
    { tiles: 6, step: 3, trap: 2, bare: true, goal: "🪀" },
    { tiles: 4, step: 4, trap: 1, bare: true, goal: "🎂" },
    { alt: [{ tiles: 6, step: 2, trap: 3, bare: true, goal: "🏆" }, { tiles: 5, step: 4, trap: 9, bare: true, goal: "🏆" }, { tiles: 3, step: 6, trap: 2, bare: true, goal: "🏆" }] }
  ],
}));
