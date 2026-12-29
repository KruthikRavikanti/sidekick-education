// Fire Rescue: Longer or Shorter. Skill 2.MD.B.5-1.
// Adding and subtracting lengths in the same unit: the child pulls a real ladder up or down a ruler, or lays hose end to end,
// to bring a baby dragon with the hiccups a drink of water. Choosing the opposite operation is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "rescue",
  title: "Fire Rescue: Longer or Shorter",
  emoji: "🚒",
  premise: "Hiccup the baby dragon has the hiccups. Hic! Every hic makes fire. Bring him a drink of water!",
  outro: "Longer or higher: add. Shorter or lower: take away. Hiccup says thank you.",
  hint: "Is the length getting longer or shorter in the story?",
  tag: "picks_opposite_operation",
  rounds: [
    { station: "ladder", min: 0, max: 40, step: 5, unit: " feet", from: 25, ask: "The ladder is at 25 feet. Hiccup is 10 feet lower. Get him a drink!", ans: 15, trap: 35, why: "Lower means down, so the ladder comes down from 25.", win: "25 − 10 = 15 feet. Hiccup got his drink!" },
    { station: "hose", pieces: [7, 5, 9, 12], unit: " m", out: 8, ask: "Hiccup is 20 m away. 8 m of hose are out. Lay the rest!", ans: 12, trap: 28, why: "Part of the 20 is out already, so the rest is shorter than 20.", win: "20 − 8 = 12 m. Now it reaches!" },
    { station: "ladder", min: 0, max: 40, step: 5, unit: " feet", from: 15, ask: "The ladder is at 15 feet. Hiccup is 20 feet higher. Go!", ans: 35, trap: 5, why: "Higher means up, so the ladder goes up from 15.", win: "15 + 20 = 35 feet. Hiccup got his drink!" },
    { station: "hose", pieces: [10, 8, 12, 6, 14], unit: " m", out: 12, ask: "Hiccup is 30 m away. 12 m of hose are out. Lay the rest!", ans: 18, trap: 42, why: "Some hose is out already, so we need less than 30.", win: "30 − 12 = 18 m. Now it reaches!" },
    { alt: [
      { station: "ladder", min: 0, max: 40, step: 5, unit: " feet", from: 30, ask: "The ladder is at 30 feet. Hiccup is 10 feet lower. Where is he?", ans: 20, trap: 40 },
      { station: "ladder", min: 0, max: 40, step: 5, unit: " feet", from: 20, ask: "The ladder is at 20 feet. Hiccup is 15 feet higher. Where is he?", ans: 35, trap: 5 },
      { station: "hose", pieces: [9, 7, 10, 8, 6], unit: " m", out: 9, ask: "Hiccup is 25 m away. 9 m of hose are out. Lay the rest!", ans: 16, trap: 34 } ] },
  ],
}));
