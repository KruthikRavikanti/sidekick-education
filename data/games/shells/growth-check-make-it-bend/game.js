// Growth Check: Make It Bend. Skill 8.F.A.3-2. Give examples of functions that are not linear.
// The known slip: thinking any rule or any growth makes a line.
Sidekick.game(Sidekick.shell({
  shell: "growthcheck",
  title: "Growth Check: Make It Bend",
  emoji: "🎞️",
  premise: "The director is tired of straight lines. Shape films that grow, but never in a line.",
  outro: "If the steps are not all equal, the function is not linear.",
  hint: "A line repeats the same step. Make the steps different.",
  tag: "thinks_everything_is_linear",
  rounds: [
    { kind: "level", two: [1, 4], real: 9 },
    { kind: "bend", from: 0, to: 12, look: "rumor", order: "A rumor spreads in every frame. But never in a straight line." },
    { kind: "bend", from: 16, to: 0, how: "fast", look: "battery", order: "The battery runs down: slowly first, then faster and faster." },
    { kind: "bend", from: 0, to: 16, how: "slow", look: "plant", order: "The plant shoots up fast, then slower and slower." },
    { alt: [{ kind: "bend", from: 0, to: 16, how: "fast", look: "tank", order: "Somebody left the tap on: slowly first, then faster and faster." }, { kind: "bend", from: 2, to: 14, how: "slow", look: "plant", order: "The plant shoots up fast, then slower and slower." }, { kind: "bend", from: 16, to: 0, how: "slow", look: "candle", order: "The candle melts fast at first, then slower and slower." }] }
  ],
}));
