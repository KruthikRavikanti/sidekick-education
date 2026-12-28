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
    { kind: "wheel", caps: [3, 5] },
    { kind: "wheel", die: 5 },
    { kind: "wheel", parts: [2, 1, 1], want: 1 },
    { kind: "wheel", caps: [2, 3, 5] },
    { alt: [
      { kind: "wheel", caps: [4, 3, 2] },
      { kind: "wheel", caps: [5, 7] },
      { kind: "wheel", parts: [4, 1, 3], want: 2 }
    ] }
  ],
}));
