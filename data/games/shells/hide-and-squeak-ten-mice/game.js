// Hide and Squeak: Ten Mice. Skill K.OA.A.4-2. How many more make 10? Some mice are in sight, the rest are hiding.
// The known slip: guessing, not counting up to 10.
Sidekick.game(Sidekick.shell({
  shell: "mousehide",
  title: "Hide and Squeak: Ten Mice",
  emoji: "🧀",
  premise: "Ten mice live here, but you only see some of them. Put out one cheese for each hiding mouse!",
  kind: "ten",
  outro: "Count up to 10 to find how many are hiding.",
  hint: "Start with the mice you see. Count up until you say 10.",
  tag: "guesses_the_partner",
  rounds: [
    { see: 6, thing: "tub", trap: 5 },
    { see: 8, thing: "piano", trap: 3 },
    { see: 3, thing: "dresser", trap: 5 },
    { see: 5, thing: "chair", trap: 6 },
    { alt: [
      { see: 4, thing: "piano", trap: 5 },
      { see: 7, thing: "tub", trap: 4 },
      { see: 2, thing: "dresser", trap: 9 }
    ] }
  ],
}));
