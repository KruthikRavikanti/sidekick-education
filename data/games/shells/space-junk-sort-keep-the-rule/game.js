// Space Junk Sort: Keep the Rule. Skill K.MD.B.3-1.
// Sorting into given categories: a robot holds one piece of junk at a time and the child taps the bin it belongs in.
// The known slip: switching from the rule on the bins to the other attribute partway through
Sidekick.game(Sidekick.shell({
  shell: "junk",
  title: "Space Junk Sort: Keep the Rule",
  emoji: "🛰",
  premise: "The planet is a mess! Help the robot sort the junk into the right bins.",
  outro: "Pick one rule and keep it for every piece.",
  hint: "Look at the picture on the bins. Is it about shape or about color?",
  tag: "changes_the_rule_partway",
  rounds: [
    { items: ["star red", "ring blue", "star blue", "ring red", "star red", "ring blue"], by: "shape", trap: { item: 3, bin: 2 } },
    { items: ["cube green", "bolt yellow", "cube yellow", "bolt green", "cube green", "bolt yellow", "cube yellow"], by: "color", trap: { item: 3, bin: 1 } },
    { items: ["star red", "ring blue", "bolt red", "ring red", "star blue", "bolt blue", "star red"], by: "shape", trap: { item: 4, bin: 1 } },
    { items: ["cube red", "star green", "cube blue", "ring red", "star blue", "ring green", "cube green", "star red"], by: "color", trap: { item: 3, bin: 1 } },
    { alt: [{ items: ["bolt yellow", "star blue", "cube yellow", "star yellow", "bolt blue", "cube blue", "star blue"], by: "shape", trap: { item: 4, bin: 1 } }, { items: ["ring green", "cube red", "ring red", "star yellow", "cube yellow", "star green", "ring yellow"], by: "color", trap: { item: 3, bin: 1 } }, { items: ["cube blue", "ring green", "bolt blue", "ring blue", "cube green", "bolt green", "ring blue", "cube blue"], by: "shape", trap: { item: 4, bin: 1 } }] },
  ],
}));
