// Level the Towers: Fair Share. Skill 6.SP.A.3-3.
// The mean as a fair share: first the child moves blocks by hand until everybody carries the same, then pulls a laser line to the height that every tower will have.
// The known slip: taking the most common height or the middle tower instead of sharing all the blocks out
Sidekick.game(Sidekick.shell({
  shell: "towers",
  title: "Level the Towers: Fair Share",
  emoji: "🦫",
  premise: "The beavers want to carry the same load. Share the blocks, and later say it before you do it!",
  outro: "The mean is the fair share: all the blocks shared out equally.",
  hint: "All the blocks, shared out equally. Who has too many, and who has too few?",
  tag: "takes_the_common_or_middle",
  sky: "sunset",
  rounds: [
    { towers: [1, 2, 6], trap: 2 },
    { towers: [2, 2, 5, 7], trap: 2 },
    { towers: [1, 3, 8], trap: 3, call: true, teach: 1 },
    { towers: [3, 3, 3, 7], trap: 3, call: true },
    { alt: [{ towers: [1, 1, 4, 6], trap: 1, call: true }, { towers: [2, 4, 4, 6, 9], trap: 4, call: true }, { towers: [0, 2, 2, 8], trap: 2, call: true }, { towers: [1, 5, 6], trap: 5, call: true }, { towers: [2, 2, 2, 6, 8], trap: 2, call: true }] }
  ],
}));
