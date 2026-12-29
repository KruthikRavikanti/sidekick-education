// Candy Factory: Pack a Box. Skill 2.NBT.B.5-1.
// Adding two-digit numbers by hand: sweep ten loose candies into the open box until it snaps shut, then write the label.
// Leaving the new ten out (27 + 15 = 32) is the known slip: then Pockets the raccoon walks off with that whole box.
Sidekick.game(Sidekick.shell({
  shell: "candy",
  title: "Candy Factory: Pack a Box",
  emoji: "🍬",
  premise: "Two candy orders come in at once. A box holds 10. Sweep the candies in, then write the label. Pockets the raccoon takes what is not on it!",
  outro: "When the ones add past nine, ten of them make one more ten. Count that new ten with the others.",
  hint: "Did you count the new box too? Every box is ten.",
  tag: "forgets_new_ten",
  rounds: [
    { add: [27, 15] },
    { add: [38, 24] },
    { add: [45, 28], hint: "Every box is ten. Count the boxes, then the loose candies." },
    { add: [56, 37] },
    { alt: [{ add: [48, 36] }, { add: [67, 25] }, { add: [29, 53] }, { add: [36, 47] }, { add: [58, 24] }] },
  ],
}));
