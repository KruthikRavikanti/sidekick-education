// Fire Rescue: Longer or Shorter. Skill 2.MD.B.5-1.
// The same kind of problems as the template game "Yarn Shop", played through the rescue shell.
// Adding and subtracting lengths in the same unit. Choosing the opposite operation is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "rescue",
  title: "Fire Rescue: Longer or Shorter",
  emoji: "🚒",
  premise: "A building is on fire. Work out each length, put the fire out and climb to the next floor.",
  outro: "Lengths in the same unit can be added and subtracted like any numbers.",
  hint: "Is the length getting longer or shorter in the story?",
  tag: "picks_opposite_operation",
  rounds: [
    { station: "ladder", min: 0, max: 40, step: 5, unit: " feet", ask: "The ladder is up 25 feet. The fire is 10 feet lower. Where should the ladder be?", ans: 15, trap: 35, why: "The fire is lower, so the ladder comes down from 25.", win: "The fire is out! 25 − 10 = 15 feet." },
    { station: "hose", pieces: [7, 5, 9, 12], unit: " m", ask: "The hose must reach 20 m. 8 m are out already. Join the rest.", ans: 12, trap: 28, why: "Part of the 20 is already out, so the rest is shorter than 20.", win: "The fire is out! 20 − 8 = 12 m." },
    { station: "ladder", min: 0, max: 40, step: 5, unit: " feet", ask: "The ladder is up 15 feet. Raise it 20 feet more. Where is it now?", ans: 35, trap: 5, why: "The ladder goes up, so it is higher than 15.", win: "The fire is out! 15 + 20 = 35 feet." },
    { station: "hose", pieces: [10, 8, 12, 6, 14], unit: " m", ask: "A 30 m hose has 12 m rolled out. Build what is still on the reel.", ans: 18, trap: 42, why: "Some hose is out already, so less than 30 is left.", win: "The fire is out! 30 − 12 = 18 m." },
    { alt: [
      { station: "ladder", min: 0, max: 40, step: 5, unit: " feet", ask: "The ladder is up 30 feet. Lower it 10 feet. Where is it now?", ans: 20, trap: 40 },
      { station: "ladder", min: 0, max: 40, step: 5, unit: " feet", ask: "The ladder is up 10 feet. Raise it 15 feet more. Where is it now?", ans: 25, trap: 5 },
      { station: "hose", pieces: [9, 7, 10, 8, 6], unit: " m", ask: "The hose must reach 25 m. 9 m are out already. Join the rest.", ans: 16, trap: 34 } ] },
  ],
}));
