// Capsule Machine: Fair Slices. Skill 7.SP.C.7-1. Build a model where every outcome is equally likely.
// The known slip: "gold or not gold, so it is one half".
Sidekick.game(Sidekick.shell({
  shell: "capsules",
  title: "Capsule Machine: Fair Slices",
  emoji: "🎡",
  premise: "Turn a dome of capsules into a wheel. Every capsule gets one slice, and all slices are the same size.",
  outro: "Count everything that can happen, give each one an equal slice, then count the gold ones.",
  hint: "Give every capsule, or every face of the die, a slice of its own.",
  tag: "assumes_equal_chances",
  rounds: [
    { kind: "wheel", caps: [3, 5], ask: "The dome is stuck. Make a wheel with the same chance of gold." },
    { kind: "wheel", die: 5, ask: "The die rolled under the fridge. You need a 5. Make a wheel with the same chance." },
    { kind: "wheel", parts: [2, 1, 1], want: 1, ask: "Three colors, but this old wheel is lopsided. Cut a fair one: what is the chance of gold?" },
    { kind: "wheel", caps: [2, 3, 5], ask: "Three colors in the dome. Make a wheel with the same chance of gold." },
    { alt: [
      { kind: "wheel", caps: [4, 3, 2] },
      { kind: "wheel", caps: [5, 7] },
      { kind: "wheel", parts: [4, 1, 3], want: 2 }
    ] }
  ],
}));
