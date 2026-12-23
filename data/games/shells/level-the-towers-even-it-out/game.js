// Level the Towers: Even It Out. Skill 5.MD.B.2-2.
// Redistributing a set of measurements equally: the child slides a level line until the blocks above it exactly fill the holes below it, which is what sharing the total out evenly means.
// The known slip: picking the tallest or the most common height instead of evening out
Sidekick.game(Sidekick.shell({
  shell: "towers",
  title: "Level the Towers: Even It Out",
  emoji: "🧱",
  premise: "Some towers are tall and some are short. Move blocks until every tower is the same.",
  outro: "Evening out means the tall ones give to the short ones.",
  hint: "Blocks above the line have to fill the holes under it. Are there too many, or too few?",
  tag: "cannot_share_out_equally",
  rounds: [
    { towers: [1, 3, 5], trap: 5, ask: "Make every tower the same height. How tall is each?" },
    { towers: [2, 2, 5, 7], trap: 2, ask: "Share the blocks out evenly. How tall is each tower?" },
    { towers: [0, 4, 5, 7], trap: 5, ask: "One tower has none! Even them out. How tall?" },
    { towers: [1, 1, 3, 5, 5], trap: 5, ask: "Five towers. Even them out. How tall?" },
    { alt: [{ towers: [3, 3, 9], trap: 3, ask: "Even them out. How tall is each?" }, { towers: [0, 2, 6, 8], trap: 8, ask: "Even them out. How tall is each?" }, { towers: [1, 2, 2, 7], trap: 2, ask: "Even them out. How tall is each?" }, { towers: [4, 4, 5, 7, 5], trap: 4, ask: "Even them out. How tall is each?" }, { towers: [0, 6, 6], trap: 6, ask: "Even them out. How tall is each?" }] }
  ],
}));
