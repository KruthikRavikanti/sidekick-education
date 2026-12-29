// Treasure Scale: Both Sides. Skill 8.EE.C.7-2.
// Solving equations with the variable on both sides, played with chests on both pans of a balance scale.
// Adding the chests together instead of taking the same number off both sides (3x + 2 = x + 10 gives 2) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "scale",
  sky: "cave",
  title: "Treasure Scale: Both Sides",
  emoji: "⚖️",
  premise: "Now there are chests on both sides of the scale. Every chest still holds the same.",
  outro: "Take the same number of chests off both sides first. Then the loose coins. Then share.",
  hint: "Take a chest off both sides until only one side has chests. Then take the loose coins off both sides.",
  tag: "adds_the_variable_terms",
  rounds: [
    { boxes: 2, rboxes: 1, extra: 3, total: 9, trap: 2, show: "letter" },
    { boxes: 3, rboxes: 1, extra: 2, total: 10, trap: 2, show: "equation" },
    { boxes: 3, rboxes: 2, extra: 2, total: 7, trap: 1 },
    { boxes: 3, rboxes: 1, extra: 4, total: 12, trap: 2 },
    { alt: [{ boxes: 2, rboxes: 1, extra: 2, total: 8, trap: 2 }, { boxes: 3, rboxes: 1, extra: 3, total: 11, trap: 2 }, { boxes: 3, rboxes: 2, extra: 1, total: 6, trap: 1 }, { boxes: 2, rboxes: 1, extra: 4, total: 10, trap: 2 }] },
  ],
}));
