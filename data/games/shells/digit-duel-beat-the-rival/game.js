// Digit Duel: Beat the Rival. Skill 2.NBT.A.4-1.
// Comparing three-digit numbers by hundreds, then tens, then ones: the child lays digit cards into slots to beat a rival whose number is the second best the cards can make.
// The known slip: putting a big digit in a place that is worth less
Sidekick.game(Sidekick.shell({
  shell: "duel",
  title: "Digit Duel: Beat the Rival",
  emoji: "🏆",
  premise: "Lay down your digit cards to make a number that beats the rival!",
  outro: "Hundreds first, then tens, then ones.",
  hint: "Which place is worth the most? Put your biggest card there.",
  tag: "big_digit_in_the_wrong_place",
  rounds: [
    { cards: [3, 5, 2], trap: 352 },
    { cards: [6, 1, 8], trap: 618 },
    { cards: [4, 9, 7], trap: 794 },
    { cards: [2, 9, 5], goal: "small", trap: 592 },
    { alt: [{ cards: [7, 3, 8, 1], trap: 7831 }, { cards: [2, 6, 4, 9], trap: 9462 }, { cards: [5, 1, 7, 3], goal: "small", trap: 1537 }, { cards: [8, 4, 6, 2], trap: 8624 }] },
  ],
}));
