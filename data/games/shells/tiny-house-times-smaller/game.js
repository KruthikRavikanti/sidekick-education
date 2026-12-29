// Tiny House: Times Smaller. Skill 4.OA.A.1-1.
// Times as many as a length: the big thing is 5 times as long as the tiny copy, and the child pulls the tiny one to size, then 5 copies march along the big one.
// The known slip: reading "5 times as long" as "5 longer", so a big 20 gives a tiny 15
Sidekick.game(Sidekick.shell({
  shell: "tiny",
  title: "Tiny House: Times Smaller",
  emoji: "🏠",
  premise: "A tiny family lives under Gran's floor! Pull each tiny thing to just the right size.",
  outro: "\"5 times as long\" means 5 of the small one fit along the big one.",
  hint: "How many of your tiny one fit along the big one? Count the pieces.",
  tag: "times_as_more_than",
  rounds: [
    { real: 12, scale: 3, trap: 9 },
    { real: 20, scale: 5, trap: 15 },
    { real: 16, scale: 4, trap: 12 },
    { real: 18, scale: 2, trap: 16 },
    { alt: [{ real: 24, scale: 6, trap: 18 }, { real: 21, scale: 3, trap: 18 }, { real: 20, scale: 4, trap: 16 }, { real: 15, scale: 5, trap: 10 }, { real: 18, scale: 3, trap: 15 }] }
  ],
}));
