// Downhill: The Start Hut. Skill 8.EE.B.6-3. The rule y = mx + b: slope m and start b.
// The known slip: taking b for the slope, so the two numbers are swapped.
Sidekick.game(Sidekick.shell({
  shell: "downhill",
  title: "Downhill: The Start Hut",
  emoji: "🛖",
  premise: "Every run has a start hut and a tilt. Set both, read the rule, and drop in.",
  outro: "In y = mx + b, the line starts at b. It changes by m for every 1 over.",
  hint: "First set the hut where x is 0. Then set how much it changes for 1 over.",
  tag: "swaps_slope_and_intercept",
  rounds: [
    { kind: "hut", m: 2, b: 3, trap: [3, 2] },
    { kind: "hut", m: -1, b: 4, trap: [4, -1] },
    { kind: "hut", m: 4, b: -3, give: "rule", trap: [-3, 4], say: "Slide the hut down the axis. Then tilt the run." },
    { kind: "hut", m: 2, b: 1, give: "gates", at: [2, 4], trap: [1, 2] },
    { alt: [{ kind: "hut", m: 3, b: -2, give: "rule", trap: [-2, 3] }, { kind: "hut", m: -2, b: 4, give: "rule", trap: [4, -2] }, { kind: "hut", m: 0.5, b: 2, give: "gates", at: [2, 6], trap: [2, 1] }] }
  ],
}));
