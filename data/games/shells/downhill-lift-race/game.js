// Downhill: Lift Race. Skill 8.EE.B.5-2. Compare proportional relationships given in different forms.
// The known slip: comparing the numbers on the cards without finding each rate for 1.
Sidekick.game(Sidekick.shell({
  shell: "downhill",
  title: "Downhill: Lift Race",
  emoji: "🥇",
  premise: "One lift has a rule, one has a table. Tilt both hills to the same scale and see who really wins.",
  outro: "Find the amount for 1 in both. Then compare.",
  hint: "What is each one worth for just 1? Tilt the hill to that height above 1.",
  tag: "compares_without_unit_rate",
  rounds: [
    { kind: "race", a: { rule: 3 }, b: { words: [4, 10] } },
    { kind: "race", a: { table: [2, 5] }, b: { rule: 4 } },
    { kind: "race", a: { rule: 3 }, b: { table: [4, 10] }, low: true, x: "rides", y: "$", names: ["Pass A", "Pass B"] },
    { kind: "race", a: { words: [2, 9] }, b: { table: [3, 12] } },
    { alt: [{ kind: "race", a: { words: [4, 6] }, b: { rule: 2 } }, { kind: "race", a: { rule: 2 }, b: { words: [3, 4.5] }, low: true, x: "rides", y: "$", names: ["Pass A", "Pass B"] }, { kind: "race", a: { table: [4, 12] }, b: { rule: 3.5 } }] }
  ],
}));
