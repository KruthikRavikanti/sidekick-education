// Ride Wars: One Color Gone. Skill 8.EE.C.8-3. Solve systems by substitution and elimination.
// The known slip: finding one value and stopping there.
Sidekick.game(Sidekick.shell({
  shell: "ridewars",
  title: "Ride Wars: One Color Gone",
  emoji: "🎟️",
  premise: "Two mystery ticket prices, two receipts. Make one color vanish and the rest is easy.",
  outro: "Get rid of one unknown, find the other, then go back.",
  hint: "First leave only one color in the bottom bar. Then use that price in a receipt.",
  tag: "stops_after_one_value",
  rounds: [
    { kind: "swap", rule: [2, 0], bill: [1, 1, 12] },
    { kind: "cancel", one: [1, 1, 10], two: [1, -1, 4] },
    { kind: "cancel", one: [2, 1, 11], two: [1, 1, 7] },
    { kind: "swap", rule: [1, 3], bill: [2, 1, 12] },
    { alt: [{ kind: "cancel", one: [1, 1, 12], two: [1, -1, 2] }, { kind: "swap", rule: [3, 0], bill: [1, 1, 16] }, { kind: "cancel", one: [3, 1, 14], two: [1, 1, 8] }] }
  ],
}));
