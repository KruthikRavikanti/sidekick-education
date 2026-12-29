// Launch Line: Proportional or Not. Skill 7.RP.A.2-1. One straight line from (0, 0) has to hit every point.
// The known slip: calling any straight line, or anything that goes up evenly, proportional.
Sidekick.game(Sidekick.shell({
  shell: "launchline",
  title: "Launch Line: Proportional or Not",
  emoji: "🛰",
  premise: "One laser. One launch pad. Find out which drone crews really fly in proportion.",
  outro: "Proportional means one straight line that starts at (0, 0). Up ÷ across is always the same.",
  hint: "Try up ÷ across for each drone. Is it always the same number?",
  tag: "any_straight_line",
  rounds: [
    { drones: [[1, 4], [2, 8], [3, 12]], trap: [4, [2]], grid: [4, 16, 1, 4], heads: ["x", "y"], ask: "Can one laser from the pad light the whole crew? Tag any drone it misses." },
    { drones: [[1, 3], [2, 5], [3, 7]], trap: [3, []], grid: [4, 10, 1, 2], heads: ["x", "y"], ask: "This crew swears it is proportional. Aim the laser. Tag any it misses.", win: "Not proportional. It goes up evenly, but 5 ÷ 2 is not 3." },
    { drones: [[0, 2], [1, 4], [2, 6]], line: true, trap: [4, []], grid: [4, 10, 1, 2], ask: "A straight path! Is it proportional? Aim the laser. Tag any drone it misses.", win: "Not proportional. The path starts at (0, 2), not at the pad." },
    { drones: [[2, 3], [4, 6], [10, 15]], trap: [1.5, [2]], step: 0.5, grid: [12, 16, 2, 4], heads: ["x", "y"], ask: "What odd spacing! Proportional or not? Aim, and tag any it misses.", win: "Proportional! The steps are uneven, but up ÷ across is always 1.5." },
    { alt: [
      { drones: [[1, 6], [2, 10], [3, 14]], trap: [6, []], grid: [4, 16, 1, 4], heads: ["x", "y"], top: 8 },
      { drones: [[0, 3], [2, 5], [4, 7]], line: true, trap: [2.5, []], step: 0.5, grid: [6, 10, 1, 2], ask: "Proportional? Aim the laser. Tag any drone it misses." },
      { drones: [[1, 1], [2, 4], [3, 9]], trap: [1, []], grid: [4, 10, 1, 2], heads: ["x", "y"] },
    ] },
  ],
}));
