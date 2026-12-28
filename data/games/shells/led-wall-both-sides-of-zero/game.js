// LED Wall: Both Sides of Zero. Skill 8.EE.A.2-1. x² = 49 is true at 7 and at −7. x³ = 27 is true only at 3.
// The known slip: forgetting the negative square root.
Sidekick.game(Sidekick.shell({
  shell: "ledwall",
  title: "LED Wall: Both Sides of Zero",
  emoji: "🎤",
  premise: "The stage floor is a number line. Tape every spot where the singer lights up exactly the right wall.",
  outro: "x² = 49 has two answers, 7 and −7. x³ = 27 has only one, 3.",
  hint: "Find one spot. Then look at the other side of 0.",
  tag: "forgets_negative_root",
  rounds: [
    { solve: 9, trap: [3], ask: "The singer wants 9 panels lit. Tape EVERY spot where x² = 9." },
    { solve: 49, trap: [7], ask: "Big song, 49 panels. Tape EVERY spot where x² = 49." },
    { solve: 27, pow: 3, trap: [-3, 3], ask: "Bass drop: 27 speakers. Tape EVERY spot where x³ = 27.", why: "−3 × −3 is 9, and 9 × −3 is −27. That spot plays backward." },
    { solve: -8, pow: 3, trap: [2], ask: "The backward part of the song. Tape EVERY spot where x³ = −8.", win: "Only −2. A cube can be negative: −2 × −2 × −2 = −8.", why: "2 × 2 × 2 is 8, not −8. Try the other side of 0." },
    { alt: [{ solve: 64, trap: [8], ask: "Last song. Tape EVERY spot where x² = 64." }, { solve: 36, trap: [6], ask: "Last song. Tape EVERY spot where x² = 36." }, { solve: 81, trap: [9], ask: "Last song. Tape EVERY spot where x² = 81." }] },
  ],
}));
