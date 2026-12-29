// Egg Farm: Fill the Boxes. Skill 3.OA.A.2-2.
// Division as "how many groups" (12 eggs, 3 in a box, 4 boxes), played as filling one egg box after the other until the basket is empty.
// Answering with how many go in a box, not how many boxes (12 eggs, 3 in a box, "3"), is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "eggs",
  title: "Egg Farm: Fill the Boxes",
  emoji: "🥚",
  premise: "The egg truck is waiting! Every box holds the same number of eggs.",
  outro: "How many boxes? Count the groups.",
  hint: "Fill one more box. Is there an egg for every place in it?",
  tag: "size_for_groups",
  rounds: [
    { pack: [12, 3], trap: 3 },
    { pack: [10, 2], trap: 2 },
    { pack: [18, 6], trap: 6 },
    { pack: [20, 4], trap: 4 },
    { alt: [{ pack: [15, 5], trap: 5 }, { pack: [24, 6], trap: 6 }, { pack: [12, 2], trap: 2 }, { pack: [16, 4], trap: 3 }] },
  ],
}));
