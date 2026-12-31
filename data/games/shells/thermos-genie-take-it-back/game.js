// Thermos Genie: Take It Back! Skill 3.OA.B.6-2. Write related multiplication and division facts: 28 ÷ 4 = 7, and back again 7 × 4 = 28.
// The slip: the child goes back with the same math, 7 ÷ 4 for 28 ÷ 4, or 45 × 5 for 9 × 5.
Sidekick.game(Sidekick.shell({
  shell: "thermosgenie",
  title: "Thermos Genie: Take It Back!",
  emoji: "🍪",
  premise: "A sleepy genie in an old thermos grants wishes that go too far. Undo them before the principal comes!",
  outro: "× and ÷ undo each other. 28 ÷ 4 = 7, so 7 × 4 = 28.",
  hint: "The genie did × or ÷. The other one brings everything back.",
  tag: "same_math_to_go_back",
  rounds: [
    { kind: "undo", from: 28, wish: "÷ 4", of: "cookie" },
    { kind: "undo", from: 9, wish: "× 5", of: "frog" },
    { kind: "undo", from: 54, wish: "÷ 9", of: "pencil" },
    { kind: "undo", from: 8, wish: "× 4", of: "snail", smudge: true },
    { alt: [
      { kind: "undo", from: 63, wish: "÷ 7", of: "donut", smudge: true },
      { kind: "undo", from: 48, wish: "÷ 6", of: "banana", smudge: true },
      { kind: "undo", from: 27, wish: "÷ 9", of: "duck", smudge: true }
    ] }
  ],
  spares: [
    { kind: "undo", from: 40, wish: "÷ 5", of: "sock" },
    { kind: "undo", from: 24, wish: "÷ 8", of: "donut" },
    { kind: "undo", from: 7, wish: "× 3", of: "duck" },
    { kind: "undo", from: 4, wish: "× 9", of: "snail" },
    { kind: "undo", from: 6, wish: "× 7", of: "frog", smudge: true },
    { kind: "undo", from: 5, wish: "× 6", of: "sock", smudge: true }
  ]
}));
