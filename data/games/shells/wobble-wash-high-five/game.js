// Wobble Wash: High Five! Skill 2.MD.D.10-2. How many more: the puffs that are missing until the short bar is level with the tall one.
// The slip: "more" means plus, so 6 and 2 are added.
Sidekick.game(Sidekick.shell({
  shell: "wobblewash", sky: "sunset",
  title: "Wobble Wash: High Five!",
  emoji: "✋",
  premise: "The short tube man wants a high five from the tall one. Pump just enough air into the tank!",
  outro: "How many more is the piece between the two tops, not both bars together.",
  hint: "Start at the top of the short man. Count the lines up to the tall one.",
  tag: "adds_to_compare",
  rounds: [
    { kind: "more", graph: { pig: 6, duck: 2, cow: 4 }, big: "pig", small: "duck" },
    { kind: "more", graph: { cat: 4, dog: 3, hen: 7, frog: 5 }, big: "hen", small: "cat", few: true },
    { kind: "both", graph: { bear: 5, sheep: 2, mouse: 4 }, of: ["bear", "mouse"], tag: "takes_away_to_put_together" },
    { kind: "more", graph: { dog: 9, cat: 5, frog: 2, pig: 1 }, big: "dog", small: "frog", with: "pig" },
    { alt: [
      { kind: "more", graph: { cow: 3, hen: 5, bear: 8, duck: 6 }, big: "bear", small: "cow" },
      { kind: "more", graph: { mouse: 9, sheep: 4, frog: 7, cat: 2 }, big: "mouse", small: "cat" },
      { kind: "both", graph: { cow: 7, hen: 2, duck: 4 }, of: ["cow", "duck"], tag: "takes_away_to_put_together" }
    ] }
  ],
  spares: [
    { kind: "more", graph: { pig: 5, dog: 1, cow: 9, hen: 3 }, big: "cow", small: "dog" },
    { kind: "more", graph: { sheep: 4, bear: 5, dog: 2 }, big: "bear", small: "sheep" },
    { kind: "more", graph: { frog: 8, pig: 6, mouse: 3 }, big: "frog", small: "pig", few: true },
    { kind: "both", graph: { hen: 5, cow: 6, cat: 2 }, of: ["cow", "hen"], tag: "takes_away_to_put_together" },
    { kind: "both", graph: { duck: 7, dog: 3, pig: 5 }, of: ["duck", "dog"], tag: "takes_away_to_put_together" },
    { kind: "more", graph: { bear: 8, mouse: 1, hen: 3, sheep: 6 }, big: "bear", small: "hen", with: "mouse" },
    { kind: "more", graph: { cat: 1, cow: 7, duck: 4, frog: 2 }, big: "cow", small: "cat", with: "frog" }
  ]
}));
