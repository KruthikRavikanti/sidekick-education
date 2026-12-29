// Seesaw Park: Longer, Shorter, Heavier, Lighter. Skill K.MD.A.2-3. Comparison words, made true with the hands and hung on the right thing.
// The known slip: mixing up the two opposite words.
Sidekick.game(Sidekick.shell({
  shell: "seesawpark",
  title: "Seesaw Park: Longer or Shorter?",
  emoji: "🐛",
  premise: "Stretch the caterpillars and load the seesaw. Then hang the word flags!",
  kind: "words",
  mood: "blossom",
  outro: "If one is longer, the other is shorter.",
  hint: "Longer reaches farther. Heavier goes down on the seesaw.",
  tag: "mixes_up_opposites",
  rounds: [
    { make: [["red", "longer"]], log: 6 },
    { make: [["pig", "lighter"]], stones: 5 },
    { hang: ["spoon", "fork"] },
    { make: [["red", "shorter"], ["green", "longer"]], log: 6 },
    { alt: [
      { hang: ["book", "pencil"] },
      { hang: ["feather", "bell"] },
      { hang: ["scarf", "sock"] }
    ] }
  ],
}));
