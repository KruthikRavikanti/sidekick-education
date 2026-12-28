// Candy Factory: Open a Box. Skill 2.NBT.B.5-2.
// Subtracting two-digit numbers by hand: fill the customer's bag, turn a box upside down over the tray when the loose
// candies run out (ten tumble out), then write on the label what is left. Taking the smaller digit from the larger (52 - 37 = 25) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "candy",
  title: "Candy Factory: Open a Box",
  emoji: "🍬",
  premise: "Hungry customers! Fill each bag with what they ask for. Too few loose candies? Turn a box upside down: ten tumble out.",
  outro: "When there are not enough ones, open a ten. One ten becomes ten ones, and then you can take away.",
  hint: "Too few loose candies? Drag a box over the tray. It tips out ten.",
  tag: "smaller_from_larger",
  rounds: [
    { take: [43, 8] },
    { take: [52, 37] },
    { take: [61, 24], hint: "The bag needs 4 loose candies. Only 1 is there. Tip out a box!" },
    { take: [70, 26], hint: "No loose candies at all! Where can ten more come from?" },
    { alt: [{ take: [82, 45] }, { take: [64, 38] }, { take: [73, 29] }, { take: [90, 47] }, { take: [55, 17] }] },
  ],
}));
