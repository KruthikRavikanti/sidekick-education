// Candy Factory: Three Orders. Skill 2.NBT.B.6-1.
// Adding three or four two-digit numbers: more than one tray fills up, so more than one box gets packed.
// Losing track of a new ten (26 + 17 + 18 = 51) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "candy",
  title: "Candy Factory: Three Orders",
  emoji: "🍭",
  premise: "A busy day. Three candy orders come in at once, and the loose candies pile up fast. Pack every 10 into a box, then count.",
  outro: "When the ones add past twenty, that is two new tens. Every full tray counts.",
  hint: "How many trays have 10 candies? Tap every one to pack it, then count the boxes again.",
  tag: "loses_a_new_ten",
  rounds: [
    { add: [26, 17, 18], say: "Three orders this time. Step 1: tap EVERY tray that has 10 candies. There is more than one. Step 2: count and set the numbers." },
    { add: [34, 28, 19] },
    { add: [15, 27, 39], hint: "The loose candies fill two trays. That is two more boxes, not one." },
    { add: [18, 25, 16, 27], say: "Four orders! No counting help now. Pack every 10, then count for yourself." },
    { alt: [{ add: [27, 36, 18] }, { add: [19, 28, 37] }, { add: [16, 29, 38] }, { add: [25, 17, 49] }, { add: [38, 17, 26] }] },
  ],
}));
