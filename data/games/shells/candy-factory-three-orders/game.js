// Candy Factory: Three Orders. Skill 2.NBT.B.6-1.
// Adding three or four two-digit numbers: the loose candies fill more than one box, swept in by hand.
// Losing track of a new ten (26 + 17 + 18 = 51) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "candy",
  title: "Candy Factory: Three Orders",
  emoji: "🍭",
  premise: "A busy day! Many candy orders come in at once. Pack every ten and write the label. Pockets the raccoon is watching!",
  outro: "When the ones add past twenty, that is two new tens. Every full box counts.",
  hint: "You filled more than one box. Did you count every new one?",
  tag: "loses_a_new_ten",
  rounds: [
    { add: [26, 17, 18] },
    { add: [34, 28, 19] },
    { add: [15, 27, 39], hint: "The loose candies filled two boxes. That is two more tens, not one." },
    { add: [18, 25, 16, 27] },
    { alt: [{ add: [27, 36, 18] }, { add: [19, 28, 37] }, { add: [16, 29, 38] }, { add: [25, 17, 49] }, { add: [38, 17, 26] }] },
  ],
}));
