// Aisle Nine: Two Turns Back. Skill 7.EE.A.1-2. Expand brackets with a negative number in front.
// The slip: the plain number and the number at the brackets are joined first, so 5 − 2(x + 3) becomes 3(x + 3).
Sidekick.game(Sidekick.shell({
  shell: "aislenine",
  title: "Aisle Nine: Two Turns Back",
  emoji: "🧹",
  premise: "Bev has a drum that prints a whole dance on the floor. Roll it back too often and Otis leaves town.",
  outro: "The number at the brackets counts whole turns. The number in front is only plain steps.",
  hint: "Which number touches the brackets? Only that one turns the drum.",
  tag: "joins_before_the_brackets",
  rounds: [
    { drum: "5 − 2(x + 3)", x: [2, 4] },
    { drum: "6 − 2(2x − 1)", x: [1, 2], ask: "New moves on the drum. Print the note on the floor." },
    { drum: "2 + 3(x − 2)", x: [3, 5], ask: "A plus this time. Print the note, then mop up what cancels." },
    { drum: "4 − (2x + 3)", x: [2, 3], ask: "Only a sign at the brackets. How often does the drum turn?", hint: "One copy of the brackets means one turn. The sign tells which way." },
    { alt: [
      { drum: "7 − 3(x + 1)", x: [2, 4] },
      { drum: "1 − 4(x − 2)", x: [3, 4] },
      { drum: "−1 − 2(x − 4)", x: [2, 5] },
      { drum: "8 − 3(x + 2)", x: [1, 3] }] }
  ],
  spares: [
    { drum: "4 − 2(x + 1)", x: [2, 4] },
    { drum: "6 − 3(x + 3)", x: [1, 2] },
    { drum: "1 + 2(x − 4)", x: [2, 5], ask: "A plus this time. Print the note, then mop up what cancels." },
    { drum: "3 − (3x + 2)", x: [1, 2], ask: "Only a sign at the brackets. How often does the drum turn?" }
  ],
}));
