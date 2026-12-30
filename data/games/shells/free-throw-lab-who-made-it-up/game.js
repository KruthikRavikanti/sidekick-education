// Free Throw Lab: Who Made It Up? Skill 7.SP.C.6-2. Predict how often something happens from its chance. Real luck lands near the prediction, hardly ever right on it.
// The known slip: thinking "it goes in or it does not" means half and half.
Sidekick.game(Sidekick.shell({
  shell: "freethrow",
  title: "Free Throw Lab: Who Made It Up?",
  emoji: "🕵️",
  premise: "Every robot wrote down how often it scored. One stayed home and made its number up. Catch the faker.",
  outro: "Chance times tries tells you what to expect. Real luck lands close to it.",
  hint: "The chance tells how many crates to fill. Then look for the number that is far from yours.",
  tag: "expects_half_and_half",
  rounds: [
    { kind: "report", p: 0.3, of: 100, says: [27, 52], names: ["Rusty", "Flip"] },
    { kind: "report", p: 0.8, of: 200, says: [166, 99, 155], names: ["Bolt", "Clank", "Swish"] },
    { kind: "report", p: [1, 6], of: 300, what: "sixes", says: [56, 47, 148], names: ["Swish", "Rusty", "Flip"] },
    { kind: "report", p: 0.6, of: 350, says: [168, 203, 216], names: ["Clank", "Bolt", "Swish"] },
    { alt: [
      { kind: "report", p: [2, 6], of: 600, what: "3s and 6s", says: [207, 312, 191], names: ["Flip", "Rusty", "Clank"] },
      { kind: "report", p: 0.7, of: 400, says: [285, 274, 201], names: ["Bolt", "Flip", "Swish"] },
      { kind: "report", p: 0.4, of: 250, says: [142, 95, 106], names: ["Rusty", "Clank", "Bolt"] }
    ] }
  ],
}));
