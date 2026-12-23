// Egg Farm: Fair Shares. Skill 3.OA.A.2-1.
// Division as sharing (12 shared by 4 is 3 each), played as giving every bird the same number of eggs.
// Answering with the number of birds, not how many each one gets (12 eggs, 4 birds, "4"), is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "eggs",
  title: "Egg Farm: Fair Shares",
  emoji: "🥚",
  premise: "The birds want eggs for their nests. Share them so it is fair!",
  outro: "Sharing means everyone gets the same.",
  hint: "Give each nest one more spot. Are there enough eggs for all of them?",
  tag: "groups_for_size",
  rounds: [
    { share: [8, 2], trap: 2 },
    { share: [12, 4], trap: 4 },
    { share: [15, 3], trap: 3 },
    { share: [18, 6], trap: 6 },
    { alt: [{ share: [20, 4], trap: 4 }, { share: [12, 2], trap: 2 }, { share: [24, 6], trap: 6 }, { share: [10, 5], trap: 5 }, { share: [16, 4], trap: 3 }] },
  ],
}));
