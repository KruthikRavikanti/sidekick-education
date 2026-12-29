// Light Board: Always Even?. Skill 3.OA.D.9-2. A reason works for every number, not only for one.
// The known slip: giving one example. The cut down the middle works for 6 and breaks at 7.
Sidekick.game(Sidekick.shell({
  shell: "lightboard",
  title: "Light Board: Always Even?",
  emoji: "🎚️",
  premise: "Why is 4 times any number even? Cut the wall in two, then test it on every number!",
  outro: "4 is 2 and 2. So 4 times any number splits into two equal parts.",
  hint: "Will your cut still work when the wall gets one column wider?",
  tag: "one_example_only",
  set: "sun",
  rounds: [
    { cut: 4, n: 6 },
    { hunt: 3, hint: "Try the wall one column wider. Does somebody lose a partner?" },
    { add: [6, 8], hint: "Each number is made of pairs. Cut so every pair is split." },
    { cut: 6, n: 4 },
    { alt: [{ cut: 8, n: 6 }, { cut: 4, n: 8 }, { cut: 6, n: 8 }, { add: [4, 10] }, { hunt: 5 }] }
  ],
}));
