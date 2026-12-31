// Flamingo Taxi: One Equals Sign. Skill 3.OA.D.8-2. A story of two steps in one line: 3 × 8 − 6 = c.
// The slip: = is used for "and then", 3 × 8 = 24 − 6 = c. But 3 × 8 is 24, and 24 − 6 is 18.
Sidekick.game(Sidekick.shell({
  shell: "flamingotaxi",
  title: "Flamingo Taxi: One Equals Sign",
  emoji: "🦩",
  premise: "Two flamingos carry the Frog King and his soup. Write the story in one line, or he slides off!",
  outro: "The = says: the same on both sides. Write the whole story first, then = and the letter.",
  hint: "Hang everything that happens on one side. The = comes once, before the letter.",
  tag: "runs_on_with_equals",
  rounds: [
    { kind: "line", first: "3 × 8", op: "− 6", letter: "c", ask: "3 boxes of 8 crayons. 6 are broken. How many good ones, c?" },
    { kind: "line", first: "5 × 4", op: "+ 9", letter: "e", ask: "5 nests with 4 eggs each. 9 eggs in the grass. How many eggs, e?" },
    { kind: "line", first: "27 + 13", op: "− 12", letter: "b", ask: "27 red and 13 blue balloons. 12 fly off. How many stay, b?" },
    { kind: "line", first: "6 × 5", op: "− 4", letter: "k", done: true, ask: "6 kites with 5 bows each. 4 bows fall off. Owl hung this. Mend it for k!" },
    { alt: [
      { kind: "line", first: "6 × 7", op: "− 10", letter: "s", ask: "6 bags of 7 shells. 10 shells break. How many are whole, s?" },
      { kind: "line", first: "45 ÷ 5", op: "+ 8", letter: "m", ask: "5 kids share 45 beads fairly. Then Mia, one of them, gets 8 more. Mia's beads, m?" },
      { kind: "line", first: "7 × 3", op: "+ 15", letter: "g", ask: "7 cows with 3 bells each. A goat brings 15 bells. How many bells, g?" }
    ] }
  ],
  spares: [
    { kind: "line", first: "36 ÷ 4", op: "+ 6", letter: "a", ask: "4 friends share 36 cards fairly. Then Ann, one of them, finds 6. Ann's cards, a?" },
    { kind: "line", first: "8 × 4", op: "+ 7", letter: "t", done: true, ask: "8 teams of 4 kids. 7 more kids come. Owl hung this. Mend it for t!" },
    { kind: "line", first: "4 × 9", op: "− 12", letter: "f", ask: "4 rows of 9 seats. 12 are taken. How many are free, f?" },
    { kind: "line", first: "8 × 3", op: "+ 10", letter: "w", ask: "8 trucks with 3 wheels each. 10 spare wheels. How many wheels, w?" },
    { kind: "line", first: "50 − 18", op: "+ 7", letter: "p", ask: "50 pencils. 18 are lost, 7 come back. How many now, p?" },
    { kind: "line", first: "28 ÷ 4", op: "+ 9", letter: "n", ask: "4 squirrels share 28 nuts fairly. Then Nora, one of them, finds 9. Nora's nuts, n?" }
  ]
}));
