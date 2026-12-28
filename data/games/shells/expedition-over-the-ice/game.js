// Expedition: Over the Ice. Skill 5.MD.A.1-3. Conversions inside a problem with more than one step.
// The known slip: only one number is changed, or none (45 - 2 = 43).
Sidekick.game(Sidekick.shell({
  shell: "expedition",
  place: "ice",
  title: "Expedition: Over the Ice",
  emoji: "🧊",
  premise: "The ice has cracks! Crack the meters into centimeters and pull a ladder that fits just right.",
  outro: "Same units first. Then the numbers can meet.",
  hint: "Make both numbers the same small unit. Then take away.",
  tag: "converts_only_one",
  rounds: [
    { wide: 2, unit: "m", log: 45, trap: 43,
      ask: "The crack is 2\u00a0m wide. A log covers 45\u00a0cm. Make the ladder fit!" },
    { wide: 4, unit: "ft", log: 30, trap: 26,
      ask: "4\u00a0feet wide! A log covers 30\u00a0inches. How long is the ladder?" },
    { wide: 3, unit: "m", log: 70, logs: 2, trap: 137,
      ask: "Fog! 3\u00a0m wide. 2 logs cover 70\u00a0cm each. How long is the ladder?" },
    { pot: 2, has: [1, 300], trap: 1700,
      ask: "The cocoa pot holds 2\u00a0L. 1\u00a0L 300\u00a0mL is in. How much still fits?",
      hint: "Turn it all into milliliters. 1 L is 1,000 mL." },
    { alt: [
      { wide: 2, unit: "m", log: 85, trap: 83,
        ask: "The crack is 2\u00a0m wide. A log covers 85\u00a0cm. How long is the ladder?" },
      { wide: 3, unit: "m", log: 130, trap: 127,
        ask: "The crack is 3\u00a0m wide. A log covers 130\u00a0cm. How long is the ladder?" },
      { wide: 5, unit: "ft", log: 19, logs: 2, trap: 33,
        ask: "5\u00a0feet wide! 2 logs cover 19\u00a0inches each. How long is the ladder?" }
    ] }
  ],
}));
