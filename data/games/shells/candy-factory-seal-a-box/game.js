// Candy Factory: Pack a Box. Skill 2.NBT.B.5-1.
// Adding two-digit numbers in two steps: pack every 10 loose candies into a box, then read the number off the piles.
// Leaving the new ten out (27 + 15 = 32) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "candy",
  title: "Candy Factory: Pack a Box",
  emoji: "🍬",
  premise: "Two candy orders come in at once. A box holds 10 candies. Pack the boxes, then count how many candies there are in all.",
  outro: "When the ones add past nine, ten of them make one more ten. Count that new ten with the others.",
  hint: "Is there a tray with 10 candies in it? Tap it to pack a box. Then count the boxes again.",
  tag: "forgets_new_ten",
  rounds: [
    { add: [27, 15] },
    { add: [38, 24] },
    { add: [45, 28], hint: "Nothing is counted for you this time. Each box is 10. After you pack the full tray, how many boxes are there?" },
    { add: [56, 37] },
    { alt: [{ add: [48, 36] }, { add: [67, 25] }, { add: [29, 53] }, { add: [36, 47] }, { add: [58, 24] }] },
  ],
}));
