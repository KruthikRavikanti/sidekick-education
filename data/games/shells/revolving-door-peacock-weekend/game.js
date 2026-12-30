// Revolving Door: Peacock Weekend. Skill 7.G.B.5-2. Unknown angles with x: decide if the two angles are equal or share 180 or 90, then solve for x.
// The mistake: equal and together get swapped. Straight across is added up to 180, or side by side is set equal. The shell works out that x for every trap.
Sidekick.game(Sidekick.shell({
  shell: "revolvingdoor",
  title: "Revolving Door: Peacock Weekend",
  emoji: "🦚",
  premise: "The peacock convention has arrived. Open one feather just right and every tail fits its room.",
  outro: "Straight across: set them equal. Side by side: add them to 180° or 90°. Then find x.",
  hint: "Are the two rooms straight across, or side by side?",
  tag: "equal_and_together_swapped",
  rounds: [
    { across: ["3x", 60], hint: "Straight across is equal. Three feathers must fill 60°." },
    { line: ["2x", "x + 60"], turn: 10, hint: "Side by side on one straight pane: add them to 180." },
    { corner: ["4x", "x + 15"], turn: 45, hint: "Side by side in a square corner: add them to 90." },
    { across: ["3x + 10", "x + 70"], turn: -25, hint: "Straight across is equal. What is left when you take x from both sides?" },
    { alt: [
      { across: ["2x + 5", "x + 40"], turn: 20 },
      { line: ["4x", "x + 15"], turn: -20 },
      { corner: ["2x", "x + 24"], turn: 50 },
      { across: ["4x + 10", "x + 85"], turn: 15 }
    ] }
  ],
  spares: [
    { across: ["5x", 140], turn: 0 },
    { across: ["2x", 76], turn: 15 },
    { line: ["3x", "2x + 10"], turn: 10 },
    { line: ["5x", "x + 24"], turn: -15 },
    { corner: ["5x", "x + 12"], turn: 45 },
    { corner: ["2x + 10", "x + 17"], turn: 135 },
    { across: ["4x", "2x + 48"], turn: -25 },
    { across: ["5x", "2x + 96"], turn: 10 }
  ],
}));
