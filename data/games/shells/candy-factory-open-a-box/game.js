// Candy Factory: Open a Box. Skill 2.NBT.B.5-2.
// Subtracting two-digit numbers in two steps: fill the customer's bag (opening a box when the loose candies run out),
// then read what is left off the piles. Taking the smaller digit from the larger (52 - 37 = 25) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "candy",
  title: "Candy Factory: Open a Box",
  emoji: "🍬",
  premise: "Customers are lining up. Fill each bag with what they ask for. When the loose candies run out, open a box: it holds 10.",
  outro: "When there are not enough ones, open a ten. One ten becomes ten ones, and then you can take away.",
  hint: "Did the loose candies run out before the bag was full? Tap a box to open it, then tap Give again.",
  tag: "smaller_from_larger",
  rounds: [
    { take: [43, 8] },
    { take: [52, 37] },
    { take: [61, 24], hint: "The bag needs 4 loose candies and only 1 is out. Open a box, give the rest, then count what is left." },
    { take: [70, 26], hint: "There are no loose candies at all. Where can 10 more come from?" },
    { alt: [{ take: [82, 45] }, { take: [64, 38] }, { take: [73, 29] }, { take: [90, 47] }, { take: [55, 17] }] },
  ],
}));
