// Goat Climb: Splash or Flower. Skill 1.OA.B.3-3. Subtraction is not commutative.
// The known slip: thinking 3 - 8 is the same as 8 - 3.
Sidekick.game(Sidekick.shell({
  shell: "goatclimb",
  title: "Goat Climb: Splash or Flower",
  emoji: "💦",
  sky: "dusk",
  premise: "The same two cards can lead to a flower, or right into the pond!",
  outro: "8 − 3 and 3 − 8 are not the same. The order matters when you take away.",
  hint: "The first card is where the goat starts.",
  tag: "thinks_subtraction_can_swap",
  rounds: [
    { kind: "cards", cards: [3, 8], goal: 5 },
    { kind: "cards", cards: [8, 3], goal: "pond" },
    { kind: "cards", cards: [4, 9, 6], goal: 5, why: "4 − 9 is a bath. 9 − 4 is 5. Swap the cards!" },
    { kind: "cards", cards: [7, 2], goal: "pond" },
    { alt: [
      { kind: "cards", cards: [6, 1, 9], goal: 8 },
      { kind: "cards", cards: [4, 7, 10], goal: 6 },
      { kind: "cards", cards: [2, 5, 9], goal: 7 }
    ] }
  ],
}));
