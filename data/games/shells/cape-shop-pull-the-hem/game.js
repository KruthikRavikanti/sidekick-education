// Cape Shop: Pull the Hem. Skill 4.MD.A.3-2. One side is known, and the area or the perimeter. Find the other side.
// The known slip: uses the other formula, or takes one side away (48 square feet, 8 long, so 40).
Sidekick.game(Sidekick.shell({
  shell: "capeshop",
  title: "Cape Shop: Pull the Hem",
  emoji: "🧵",
  premise: "Madame Moth sews capes for tiny superheroes. Pull the cloth to the right size, then watch them fly!",
  outro: "Squares inside: wide times long. Trim outside: all four sides.",
  hint: "Squares fill the cape. Trim goes round the edge.",
  tag: "wrong_formula",
  rounds: [
    { wide: 4, cloth: 12, trap: 8, goal: "🥧", ask: "Pie on the next roof! Captain Nap needs 12 squares to fly.", hint: "Every row has 4 squares. How many rows make 12?", win: "4 wide and 3 long: 4 × 3 = 12 squares." },
    { wide: 6, trim: 20, trap: 8, goal: "🎁", ask: "A party! Sew all 20 of gold trim round the cape.", hint: "Top and bottom take 6 + 6. Share the rest between two sides.", win: "6 + 4 + 6 + 4 = 20. Gold all the way round!" },
    { long: 5, cloth: 40, trap: 10, goal: "🐱", ask: "A kitten is stuck! Miss Hop needs 40 squares to fly.", hint: "Every column has 5 squares. How many columns make 40?", win: "8 wide and 5 long: 8 × 5 = 40 squares.", why: "Count columns of 5. How many fives make 40?" },
    { wide: 3, trim: 24, trap: 8, goal: "🏆", ask: "He won a prize! Sew all 24 of trim round his cape.", hint: "Top and bottom take 3 + 3. That leaves 18 for two sides.", win: "3 + 9 + 3 + 9 = 24. A very long, very fancy frog." },
    { alt: [
      { wide: 9, cloth: 36, trap: 9, goal: "🎂", ask: "Birthday cake! Sir Purr needs 36 squares to fly there.", why: "Count rows of 9. How many nines make 36?" },
      { wide: 5, trim: 30, trap: 6, goal: "🎂", ask: "Birthday cake! Sew all 30 of trim round the party cape." },
      { long: 4, cloth: 28, trap: 10, goal: "🎂", ask: "Birthday cake! Sir Purr needs 28 squares to fly there.", why: "Count columns of 4. How many fours make 28?" },
    ] },
  ],
}));
