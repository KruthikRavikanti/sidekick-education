// Moving Day: Pack Ten. Skill 1.NBT.C.4-3.
// Making a new ten when there are ten or more ones: sweep ten loose toys into a box, pull the tape, then lay the card of the
// loose toys on the zero of the big card. A card of 14 on the zero of 30 reads 314: that is the known slip, and it rains pancakes.
Sidekick.game(Sidekick.shell({
  shell: "movers",
  title: "Moving Day: Pack Ten",
  emoji: "📦",
  premise: "The toys are moving into a giant tree house! Pack ten loose toys in a box. Then make the number for the truck.",
  outro: "Ten ones make one more ten. Pack the ten first, then count the tens and the ones that are left.",
  hint: "Ten or more loose toys? Sweep ten into the box and pull the tape.",
  tag: "writes_both_numbers",
  rounds: [
    { count: [3, 14] },
    { count: [2, 17] },
    { count: [4, 11], hint: "Eleven loose toys is one full box and 1 more." },
    { count: [6, 15] },
    { alt: [{ count: [5, 13] }, { count: [7, 12] }, { count: [3, 18] }, { count: [4, 16] }, { count: [6, 14] }] },
  ],
}));
