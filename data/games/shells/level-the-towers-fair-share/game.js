// Level the Towers: Fair Share. Skill 6.SP.A.3-3.
// The mean as a fair share: the child moves a level line until the blocks above it exactly fill the holes under it.
// The known slip: taking the most common height or the middle tower instead of sharing all the blocks out
Sidekick.game(Sidekick.shell({
  shell: "towers",
  title: "Level the Towers: Fair Share",
  emoji: "🧱",
  premise: "The friends built towers of different heights. Make it fair: every tower the same!",
  outro: "The mean is the fair share: all the blocks shared out equally.",
  hint: "Blocks above the line have to fill the holes under it. Are there too many, or too few?",
  tag: "takes_the_common_or_middle",
  rounds: [
    { towers: [1, 2, 6], trap: 2 },
    { towers: [2, 2, 5, 7], trap: 2 },
    { towers: [1, 3, 8], trap: 3 },
    { towers: [3, 3, 3, 7], trap: 3 },
    { alt: [{ towers: [1, 1, 4, 6], trap: 1 }, { towers: [2, 4, 4, 6, 9], trap: 4 }, { towers: [0, 2, 2, 8], trap: 2 }, { towers: [1, 5, 6], trap: 5 }, { towers: [2, 2, 2, 6, 8], trap: 2 }] }
  ],
}));
