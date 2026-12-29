// Croc Canal: Open Wide! Skill 1.NBT.B.3-2. Use >, = and < with two-digit numbers.
// The known slip: the sign turned round.
Sidekick.game(Sidekick.shell({
  shell: "crocgate",
  title: "Croc Canal: Open Wide!",
  emoji: "🐊",
  premise: "Pickle is a baby croc with no teeth yet. Open her mouth to the bigger pile of fish!",
  outro: "The wide side of the sign goes to the bigger number.",
  hint: "Which pile has more tens? The wide side goes there.",
  tag: "reverses_the_sign",
  rounds: [
    { kind: "jaw", a: 47, b: 74, ask: "Lunch time! Pickle wants the bigger pile." },
    { kind: "jaw", a: 85, b: 58, ask: "Two boats came in! Which one should she bite?" },
    { kind: "jaw", a: 36, b: 36, hide: true, ask: "Pickle hides in a barrel! Set her two sticks." },
    { kind: "jaw", rows: [[63, 36], [29, 92]], hide: true, ask: "Her brother Dill hides too. Set both signs!" },
    { alt: [
      { kind: "jaw", rows: [[58, 85], [44, 44]], hide: true, ask: "Two barrels, two hungry crocs. Set both signs!" },
      { kind: "jaw", rows: [[71, 17], [26, 62]], hide: true, ask: "Two barrels, two hungry crocs. Set both signs!" },
      { kind: "jaw", rows: [[90, 90], [19, 91]], hide: true, ask: "Two barrels, two hungry crocs. Set both signs!" }
    ] }
  ],
}));
