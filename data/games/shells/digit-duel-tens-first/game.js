// Digit Duel: Tens First. Skill 1.NBT.B.3-1.
// Comparing two-digit numbers by the tens first: the child sends two of three digit cards into the ring to beat Rex. The tens bump first.
// The known slip: putting the biggest digit in the ones place
Sidekick.game(Sidekick.shell({
  shell: "duel",
  title: "Digit Duel: Tens First",
  emoji: "🦊",
  premise: "A duel on the beach! Send two of your three cards to beat Rex the dinosaur.",
  outro: "The tens decide it first.",
  hint: "Put your biggest card in the tens place.",
  tag: "compares_the_ones_first",
  ring: "beach",
  rounds: [
    { cards: [4, 7, 2], slots: 2, trap: 47 },
    { cards: [3, 8, 5], slots: 2, trap: 58 },
    { cards: [6, 1, 9], slots: 2, trap: 69 },
    { cards: [5, 2, 8], slots: 2, goal: "small", trap: 52 },
    { alt: [{ cards: [7, 4, 9], slots: 2, trap: 79 }, { cards: [2, 6, 3], slots: 2, trap: 36 }, { cards: [8, 1, 5], slots: 2, goal: "small", trap: 51 }, { cards: [9, 3, 6], slots: 2, trap: 69 }] },
  ],
}));
