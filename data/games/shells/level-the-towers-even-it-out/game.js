// Level the Towers: Even It Out. Skill 5.MD.B.2-2.
// Redistributing a set of measurements equally: the child takes blocks off the tall towers and puts them on the short ones until every beaver carries the same, which is what sharing the total out evenly means.
// The known slip: picking the tallest or the most common height instead of evening out
Sidekick.game(Sidekick.shell({
  shell: "towers",
  title: "Level the Towers: Even It Out",
  emoji: "🦫",
  premise: "The beavers carry towers of blocks, and it is not fair! Move blocks until every tower is the same.",
  outro: "Evening out means the tall ones give to the short ones.",
  hint: "Who carries the most? Give one of those blocks to the one with the least.",
  tag: "cannot_share_out_equally",
  rounds: [
    { towers: [1, 3, 5], trap: 5 },
    { towers: [2, 2, 5, 7], trap: 2, ask: "Two of them carry only 2. Share the blocks out evenly!" },
    { towers: [0, 4, 5, 7], trap: 5, ask: "One beaver carries nothing at all! Even them out." },
    { towers: [1, 1, 3, 5, 5], trap: 5, ask: "Five beavers! Give every one of them the same." },
    { alt: [{ towers: [3, 3, 9], trap: 3, ask: "Even them out. How tall is each?" }, { towers: [0, 2, 6, 8], trap: 8, ask: "Even them out. How tall is each?" }, { towers: [1, 2, 2, 7], trap: 2, ask: "Even them out. How tall is each?" }, { towers: [4, 4, 5, 7, 5], trap: 4, ask: "Even them out. How tall is each?" }, { towers: [0, 6, 6], trap: 6, ask: "Even them out. How tall is each?" }] }
  ],
}));
