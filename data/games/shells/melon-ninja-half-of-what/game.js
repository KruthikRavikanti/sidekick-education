// Melon Ninja: Half of What? Skill 3.NF.A.1-3. The whole of a fraction.
// The known slip: a half is always the same amount.
Sidekick.game(Sidekick.shell({
  shell: "melonslice",
  title: "Melon Ninja: Half of What?",
  emoji: "🍋",
  premise: "A giant melon and a baby melon. Cut the same fraction off both, then find the melon a piece came from.",
  outro: "A fraction is part of its own whole. Bigger whole, bigger share.",
  hint: "Look at one melon at a time. Where are its equal parts?",
  tag: "half_is_always_the_same",
  sky: "pink",
  rounds: [
    { big: 24, small: 12, off: [[1, 2], [1, 2]] },
    { piece: 6, of: 3 },
    { big: 24, small: 8, off: [[1, 4], [1, 2]] },
    { piece: 5, of: 4 },
    { alt: [{ big: 24, small: 12, off: [[1, 3], [1, 3]] }, { big: 20, small: 12, off: [[1, 4], [1, 4]] }, { big: 24, small: 16, off: [[1, 2], [1, 4]] }] },
  ],
}));
