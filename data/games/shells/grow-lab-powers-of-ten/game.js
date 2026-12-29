// Grow Lab: Powers of Ten. Skill 5.NBT.A.2-3.
// 10² means two slides of the digits, 10³ means three.
// Reading 10² as 10 (one slide) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "zap",
  title: "Grow Lab: Powers of Ten",
  emoji: "🤖",
  premise: "The zapper now says 10² and 10³! Slide the digits to match.",
  outro: "10² is two slides. 10³ is three slides.",
  hint: "The little number tells you how many slots to slide. 10² is 10 × 10.",
  tag: "reads_the_power_as_ten",
  rounds: [
    { start: 4, times: 100, show: "power", trap: 40 },
    { start: 0.5, times: 1000, show: "power", trap: 5 },
    { start: 300, divide: 100, show: "power", trap: 30 },
    { start: 1.5, times: 100, show: "power", trap: 15 },
    { alt: [{ start: 2, times: 1000, show: "power", trap: 20 }, { start: 6000, divide: 1000, show: "power", trap: 600 }, { start: 0.08, times: 1000, show: "power", trap: 0.8 }, { start: 900, divide: 1000, show: "power", trap: 90 }] },
  ],
}));
