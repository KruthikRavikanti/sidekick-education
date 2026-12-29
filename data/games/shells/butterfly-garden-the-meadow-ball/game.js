// Butterfly Garden: The Meadow Ball. Skill 2.OA.C.3-3. Odd or even: the ones digit tells, because every ten is five pairs.
// The known slip: looking at the tens digit (16 starts with 1, so it must be odd).
Sidekick.game(Sidekick.shell({
  shell: "butterflygarden",
  garden: "moon",
  title: "Butterfly Garden: The Meadow Ball",
  emoji: "🎻",
  premise: "The meadow ball begins! Dots dance in pairs. Send a gold partner to every odd number.",
  outro: "Tens always make pairs. Only the ones digit tells odd or even.",
  hint: "Every ten is five pairs. Look at the ones digit.",
  tag: "looks_at_tens_digit",
  rounds: [
    { ball: [17, 16], peek: true },
    { ball: [30, 21, 14], peek: true },
    { ball: [36, 47, 50], ask: "No peeking now! Which numbers are odd?" },
    { ball: [61, 38, 25], ask: "The band is ready! Which numbers are odd?" },
    { alt: [
      { ball: [23, 58, 49, 10], ask: "The last dance! Which numbers are odd?" },
      { ball: [34, 67, 12, 45], ask: "The last dance! Which numbers are odd?" },
      { ball: [56, 41, 30, 29], ask: "The last dance! Which numbers are odd?" }
    ] }
  ],
}));
