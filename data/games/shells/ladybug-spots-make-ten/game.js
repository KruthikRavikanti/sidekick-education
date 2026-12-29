// Ladybug Spots: Make Ten. Skill K.OA.A.4-2.
// The number that makes ten with any number from 1 to 9: one wing has some spots and the child gives the other wing the rest of ten.
// The known slip: guessing a partner that is one off
Sidekick.game(Sidekick.shell({
  shell: "ladybug",
  title: "Ladybug Spots: Make Ten",
  emoji: "🦋",
  premise: "Every ladybug here wants 10 spots. How many more does she need?",
  outro: "1 and 9. 2 and 8. 3 and 7. 4 and 6. 5 and 5. All partners of ten!",
  hint: "Count up from her spots to 10. Use your fingers!",
  tag: "guesses_the_partner",
  rounds: [
    { whole: 10, part: 9, trap: 2 },
    { whole: 10, part: 5, trap: 4 },
    { whole: 10, part: 7, trap: 4 },
    { whole: 10, part: 2, trap: 7 },
    { alt: [{ whole: 10, part: 6, trap: 5 }, { whole: 10, part: 3, trap: 6 }, { whole: 10, part: 8, trap: 3 }, { whole: 10, part: 4, trap: 5 }, { whole: 10, part: 1, trap: 8 }] },
  ],
}));
