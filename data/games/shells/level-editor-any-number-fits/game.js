// Level Editor: Any Number Fits. Skill 6.EE.B.6-2. A letter can hold any number in its set, and two letters may hold the same one.
// The known slip: different letters must have different values. Leave that pair out and the stairs have a hole.
Sidekick.game(Sidekick.shell({
  shell: "leveleditor",
  title: "Level Editor: Any Number Fits",
  emoji: "🧮",
  sky: "snow",
  premise: "The letters are hungry for numbers. Feed them everything that fits, then build the stairs.",
  outro: "A letter can hold any number in its set. Two letters can even hold the same one.",
  hint: "Try numbers that feel odd. Zero? A big one? The same one twice?",
  tag: "letters_must_differ",
  rounds: [
    { any: "n + 5", v: "n", set: "any number", load: [2, 100, 0, 7, 2.5], hint: "Any number means any number. Load them all.", win: "All of them fit. n can stand for any number." },
    { sum: 4, vals: [0, 1, 2, 3, 4], hint: "x and y are two numbers. Nobody said they must be different." },
    { any: "2 × k", v: "k", set: "how many friends come", load: [0, 1, 6, 40], out: [2.5, -3], ask: "k friends come. Load every number k can be.", hint: "Can 2 and a half friends come? Can nobody come?", win: "0, 1, 6 and 40 friends can come. Half a friend cannot.", why: "k is how many friends. 0 can happen. 40 can happen. Load them all." },
    { sum: 6, vals: [0, 1, 2, 3, 4, 5, 6], hint: "Go down one stair at a time. Do not jump over the middle." },
    { alt: [
      { sum: 8, vals: [0, 2, 4, 6, 8], ask: "x and y are even. Build every x\u00a0+\u00a0y\u00a0=\u00a08." },
      { sum: 5, vals: [1, 1.5, 2, 2.5, 3, 3.5, 4], ask: "Halves count too. Build every x\u00a0+\u00a0y\u00a0=\u00a05." },
      { sum: 10, vals: [3, 4, 5, 6, 7], ask: "x and y go from 3 to 7. Build every x\u00a0+\u00a0y\u00a0=\u00a010." }
    ] }
  ],
}));
