// Snail Trail: Fraction Cards. Skill 4.NF.C.6-1.
// Tenths and hundredths as decimals: 7/100 is seven small steps (0.07), 7/10 is seven big hops (0.7).
// Writing 0.7 for 7/100 is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "snail",
  title: "Snail Trail: Fraction Cards",
  emoji: "🐢",
  premise: "The card shows a fraction! Hop and step to the same spot on the path.",
  outro: "Tenths are big hops. Hundredths are small steps.",
  hint: "Look under the line. Tenths are big hops. Hundredths are small steps.",
  tag: "tenths_for_hundredths",
  rounds: [
    { go: 0.3, show: "fraction", trap: 0.03 },
    { go: 0.07, show: "fraction", trap: 0.7 },
    { go: 0.6, show: "fraction", trap: 0.06 },
    { go: 0.42, show: "fraction", trap: 0.24 },
    { alt: [{ go: 0.09, show: "fraction", trap: 0.9 }, { go: 0.05, show: "fraction", trap: 0.5 }, { go: 0.03, show: "fraction", trap: 0.3 }, { go: 0.8, show: "fraction", trap: 0.08 }, { go: 0.15, show: "fraction", trap: 0.51 }] },
  ],
}));
