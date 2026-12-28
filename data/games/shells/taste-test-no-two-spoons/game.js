// Taste Test: No Two Spoons. Skill 7.SP.A.2-2. Samples from the same group differ a little, and that is fine.
// The known slip: expecting every sample to match the first one exactly.
Sidekick.game(Sidekick.shell({
  shell: "tastetest",
  title: "Taste Test: No Two Spoons",
  emoji: "🥕",
  premise: "Same pot, new spoon, new number. See how much samples wobble, then catch the next three in a net.",
  outro: "Samples vary a little. Many samples show you how much, and bigger samples wobble less.",
  hint: "Look where the 5 samples landed. Stretch the net from the lowest one to the highest one.",
  tag: "expects_exact_match",
  rounds: [
    { kind: "net", seq: [10, 13, 9, 11, 12, 12, 9, 11], of: 40, line: [0, 20, 5], max: 7, ask: "One spoon of 40 had 10 carrots. Where will the next 3 spoons land?" },
    { kind: "net", seq: [30, 27, 33, 31, 28, 29, 32, 28], of: 50, line: [15, 45, 5], max: 10, soup: "#c2417c", ask: "30 of 50 students picked soup. Where will the next 3 polls land?" },
    { kind: "net", seq: [25, 40, 15, 30, 20, 20, 35, 25], of: 20, line: [0, 50, 10], max: 32, unit: "%", soup: "#f08a24", ask: "Tiny samples of 20: one had 25% corn. Catch the next 3." },
    { kind: "net", seq: [25, 27, 23, 26, 24, 24, 27, 25], of: 500, line: [0, 50, 10], max: 8, unit: "%", soup: "#f08a24", ask: "Same pot, huge samples of 500: one had 25% corn. Catch the next 3." },
    { alt: [
      { kind: "net", seq: [18, 22, 14, 20, 19, 17, 21, 18], of: 60, line: [5, 35, 5], max: 11, soup: "#6aa84f", ask: "18 of 60 students want peas. Where will the next 3 polls land?" },
      { kind: "net", seq: [12, 9, 14, 11, 8, 13, 10, 9], of: 30, line: [0, 25, 5], max: 9, soup: "#e4572e", ask: "12 of 30 tasters liked it. Where will the next 3 groups land?" },
      { kind: "net", seq: [35, 31, 38, 36, 33, 34, 37, 32], of: 100, line: [20, 50, 5], max: 10, soup: "#c2417c", ask: "35 of 100 students bring lunch. Where will the next 3 polls land?" }
    ] }
  ],
}));
