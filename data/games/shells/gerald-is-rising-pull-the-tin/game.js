// Gerald Is Rising: Pull the Tin. Skill 6.EE.A.2-3. Evaluate expressions and formulas for given values: x² with x = 6 is 36.
// The mistake: the little 2 is read as times 2, so 6² becomes 12.
Sidekick.game(Sidekick.shell({
  shell: "geraldrises",
  title: "Gerald Is Rising: Pull the Tin",
  emoji: "🍞",
  premise: "Gerald is a sourdough starter with a big ego. The recipe says how big he gets tonight. Pull a tin that fits him.",
  outro: "x² means x · x. When x is 6, that is 6 · 6 = 36, not 12.",
  hint: "x² is x rows of x. Then look at what else the recipe says.",
  tag: "power_read_as_times",
  rounds: [
    { kind: "tin", x: 5 },
    { kind: "tin", x: 6, plus: 4 },
    { kind: "tin", x: 8, letter: "s", formula: "A = s²" },
    { kind: "tin", k: 2, x: 4 },
    { alt: [
      { kind: "tin", k: 2, x: 5, plus: 5 },
      { kind: "tin", k: 3, x: 4, plus: 2 },
      { kind: "tin", k: 2, x: 3, plus: 8 }
    ] }
  ],
  spares: [
    { kind: "tin", x: 4 },
    { kind: "tin", x: 3 },
    { kind: "tin", x: 4, plus: 3 },
    { kind: "tin", x: 8, plus: 2 },
    { kind: "tin", x: 7, letter: "s", formula: "A = s²" },
    { kind: "tin", x: 6, letter: "s", formula: "A = s²" },
    { kind: "tin", k: 2, x: 3 },
    { kind: "tin", k: 3, x: 4 }
  ]
}));
