// Constellation: The Star Lens. Skill 5.OA.B.3-3. Say how the terms of two patterns are related.
// The known slip: B is 3 more, from the first pair only.
Sidekick.game(Sidekick.shell({
  shell: "constellation",
  title: "Constellation: The Star Lens",
  emoji: "⭐",
  premise: "Set the lens and shine it on every A beam at once. Can one rule make them all match B?",
  outro: "Look at every pair, not only the first one.",
  hint: "Test your rule on the last pair too. Does it still fit?",
  tag: "looks_at_one_pair",
  rounds: [
    { kind: "lens", a: 3, b: 6 },
    { kind: "lens", a: 2, b: 8 },
    { kind: "lens", a: 1, b: 5 },
    { kind: "lens", a: 4, b: 12 },
    { alt: [{ kind: "lens", a: 3, b: 12 }, { kind: "lens", a: 5, b: 10 }, { kind: "lens", a: 2, b: 6 }] }
  ],
}));
