// Crank Organ: Same Time, Small Notes. Skill 3.NF.A.3-2. Make simple equivalent fractions: 1/2 = 2/4.
// The known slip: adding the same number to top and bottom (1/2 = 3/4).
Sidekick.game(Sidekick.shell({
  shell: "crankorgan",
  title: "Crank Organ: Same Time, Small Notes",
  emoji: "🥁",
  sky: "evening",
  premise: "The bear holds long, sleepy notes. Fill the same time with quick little ones and crank the organ!",
  outro: "Smaller pieces, more of them, the same length.",
  hint: "Pull until your small notes end right under the long one.",
  tag: "adds_same_number",
  rounds: [
    { same: "1/2", gears: [4], trap: [4, 3] },
    { same: "2/3", gears: [6], trap: [6, 5] },
    { same: "1/4", gears: [8], trap: [8, 5] },
    { same: "3/4", gears: [8], trap: [8, 7], hint: "Every 1/4 is 2 clicks of the 8 gear." },
    { alt: [{ same: "1/3", gears: [12], trap: [12, 10] }, { same: "5/6", gears: [12], trap: [12, 11] }, { same: "2/5", gears: [10], trap: [10, 7] }] },
  ],
}));
