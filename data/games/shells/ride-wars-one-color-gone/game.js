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
    { kind: "swap", rule: [2, 0], bill: [1, 1, 12], story: "One pink and one teal ride: $12. Teal costs twice as much." },
    { kind: "cancel", one: [1, 1, 10], two: [1, -1, 4], story: "Both rides: $10. Pink costs $4 more than teal." },
    { kind: "cancel", one: [2, 1, 11], two: [1, 1, 7], story: "Two pinks and a teal: $11. One of each: $7." },
    { kind: "swap", rule: [1, 3], bill: [2, 1, 12], story: "Two pinks and a teal: $12. Teal costs $3 more than pink." },
    { alt: [{ kind: "cancel", one: [1, 1, 12], two: [1, -1, 2], story: "Both rides: $12. Pink costs $2 more than teal." }, { kind: "swap", rule: [3, 0], bill: [1, 1, 16], story: "One of each: $16. Teal costs 3 times as much as pink." }, { kind: "cancel", one: [3, 1, 14], two: [1, 1, 8], story: "Three pinks and a teal: $14. One of each: $8." }] }
  ],
}));
