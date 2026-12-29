// Pet Vote: Build the Graph. Skill 2.MD.D.10-1.
// Building a bar graph from a crowd of voters, one bar for each kind of pet.
// Miscounting one kind in the mixed-up crowd (a bar one square short) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "vote",
  title: "Pet Vote: Build the Graph",
  emoji: "📊",
  premise: "The pets are voting! Pull up a seat for every voter.",
  outro: "One square for each vote. Count each kind.",
  hint: "Count one kind of pet at a time. Pull its bar up that many squares.",
  tag: "miscounts_a_category",
  rounds: [
    { votes: [3, 5, 2], trap: [3, 4, 2] },
    { votes: [6, 4, 7], trap: [6, 4, 6] },
    { votes: [5, 8, 3], trap: [5, 7, 3] },
    { votes: [7, 9, 6], trap: [7, 8, 6] },
    { alt: [{ votes: [8, 5, 9], trap: [8, 5, 8] }, { votes: [4, 10, 6], trap: [4, 9, 6] }, { votes: [9, 7, 5], trap: [9, 6, 5] }] },
  ],
}));
