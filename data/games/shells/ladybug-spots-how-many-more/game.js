// Ladybug Spots: How Many More?. Skill 1.OA.D.8-1.
// Finding the unknown in a + ? = c: a ladybug wants a number of spots in all and one wing already has some.
// The known slip: putting the whole number on the empty wing
Sidekick.game(Sidekick.shell({
  shell: "ladybug",
  title: "Ladybug Spots: How Many More?",
  emoji: "🐞",
  premise: "One wing has its spots. Give the other wing the rest!",
  outro: "The two parts make the whole.",
  hint: "Start at the spots she has. Count up to the number she wants.",
  tag: "writes_the_whole",
  rounds: [
    { whole: 5, part: 3, trap: 5 },
    { whole: 7, part: 4, trap: 7 },
    { whole: 8, part: 2, trap: 8 },
    { whole: 9, part: 5, trap: 9 },
    { alt: [{ whole: 9, part: 3, trap: 9 }, { whole: 8, part: 5, trap: 8 }, { whole: 7, part: 2, trap: 7 }, { whole: 6, part: 4, trap: 6 }, { whole: 10, part: 7, trap: 10 }] },
  ],
}));
