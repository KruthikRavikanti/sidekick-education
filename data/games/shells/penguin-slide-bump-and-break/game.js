// Penguin Slide: Bump and Break. Skill K.OA.A.1-3. Plus pushes ice together, minus breaks a piece off. Then build the sign for a picture.
// The known slip: not knowing what + or − asks you to do.
Sidekick.game(Sidekick.shell({
  shell: "penguinslide",
  title: "Penguin Slide: Bump and Break",
  emoji: "🧊",
  premise: "The sign says plus? Push the ice together. Minus? Break a piece off!",
  outro: "Plus means join. Minus means take away.",
  hint: "Plus: some come and join. Minus: some go away.",
  tag: "sign_means_nothing",
  sky: "sunset",
  rounds: [
    { sum: [3, "+", 2] },
    { sum: [5, "−", 1], minus: 1 },
    { sum: [4, "−", 2], make: true, bricks: [3, 2] },
    { sum: [4, "+", 3] },
    { alt: [
      { sum: [6, "−", 2], minus: 1 },
      { sum: [5, "−", 3], minus: 1 },
      { sum: [3, "+", 3], make: true, bricks: [2, 3, 1] },
    ] },
  ],
}));
