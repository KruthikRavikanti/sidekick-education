// Grow Lab: Across the Point. Skill 5.NBT.A.1-1.
// A digit is ten times the place to its right, and the rule does not stop at the decimal point: the child slides 0.4 to 4 and 3 to 0.3, one slot at a time, across the point.
// The known slip: thinking the ten-times rule stops at the decimal point
Sidekick.game(Sidekick.shell({
  shell: "zap",
  title: "Grow Lab: Across the Point",
  emoji: "🔬",
  premise: "Tiny pets this time. Ten times bigger or ten times smaller: slide the digits past the point.",
  outro: "The ten-times rule keeps going on both sides of the decimal point.",
  hint: "The point does not move. The digits slide one slot past it.",
  tag: "stops_at_the_decimal_point",
  rounds: [
    { start: 0.4, times: 10, trap: 0.04 },
    { start: 3, divide: 10, trap: 30 },
    { start: 0.6, divide: 10, trap: 6 },
    { start: 0.25, times: 10, trap: 0.025 },
    { alt: [{ start: 0.7, times: 100, trap: 7 }, { start: 5, divide: 100, trap: 0.5 }, { start: 0.09, times: 1000, trap: 9 }, { start: 15, divide: 1000, trap: 0.15 }, { start: 0.08, times: 100, trap: 0.8 }] }
  ],
}));
