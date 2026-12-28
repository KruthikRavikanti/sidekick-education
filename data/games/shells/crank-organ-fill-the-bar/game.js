// Crank Organ: Fill the Bar. Skill 5.NF.A.1-2. Add and subtract fractions with different bottoms.
// The known slip: adding tops and bottoms (1/2 + 1/3 = 2/5), so gear 5 looks right.
Sidekick.game(Sidekick.shell({
  shell: "crankorgan",
  title: "Crank Organ: Fill the Bar",
  emoji: "🎶",
  sky: "day",
  premise: "Nino's old organ plays paper songs. Fill the hole in every bar, turn the crank, and it is your song!",
  outro: "Cut both notes into the same clicks. Then you can add and take away.",
  hint: "Pick the gear whose clicks meet the end of every note.",
  tag: "adds_tops_and_bottoms",
  rounds: [
    { fill: ["1/2", "1/4"], gears: [6, 4, 3], trap: [6, 2] },
    { fill: ["1/2", "1/3"], gears: [5, 6, 4], trap: [5, 3], hint: "Gear 5 misses both notes. Which gear meets them?" },
    { fill: ["1/2"], of: "5/6", gears: [4, 6, 3], trap: [4, 1], hint: "Count in clicks of 6. The dance is 5, the bear has 3." },
    { fill: ["1/3", "1/4"], gears: [10, 12, 6], trap: [10, 6], hint: "Thirds and fourths both fit in 12 clicks." },
    { alt: [
      { fill: ["2/3", "1/4"], gears: [6, 10, 12], trap: [6, 2] },
      { fill: ["1/2", "1/8"], gears: [10, 8, 4], trap: [10, 8] },
      { fill: ["1/4"], of: "5/6", gears: [10, 6, 12], trap: [10, 4] },
    ] },
  ],
}));
