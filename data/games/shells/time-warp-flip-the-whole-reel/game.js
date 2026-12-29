// Time Warp: Flip the Whole Reel. Skill 7.NS.A.2-3. A number outside the brackets works on every film inside, sign and all. Two minus signs are two flips.
// The known slip: flipping the first film and forgetting to flip the second. Then film 2 still runs forward, and he gets slimed.
Sidekick.game(Sidekick.shell({
  shell: "timewarp",
  title: "Time Warp: Flip the Whole Reel",
  emoji: "📼",
  premise: "A pie in the face, played backward! Grab the film and flip it over, every piece of it.",
  outro: "The number outside multiplies everything inside, sign and all.",
  hints: ["The minus is for the whole reel. Did both films swing over?", "Flip first. Then count how long the film must be."],
  tag: "loses_sign_when_distributing",
  hour: "dawn",
  rounds: [
    { kind: "reel", k: -1, a: 3, b: -5, trap: [-3, -5], ask: "Messy! Play it all backward.\n−1 × (3 − 5) = ?" },
    { kind: "reel", k: -2, a: 3, b: -5, trap: [-6, -10], ask: "Backward again, 2 times as big.\n−2 × (3 − 5) = ?" },
    { kind: "chain", f: [3, -8, -0.5], teach: 1, trap: -12, hints: ["Count the minus signs. Each one flips the film.", "Half of 8 is 4. So how long is 4 × 3?"], ask: "Two warps on one film!\n(−8) × (−½) × 3 = ?" },
    { kind: "reel", k: -0.5, a: -8, b: 6, trap: [4, 3], ask: "Tiny and backward: half as big.\n−½ × (−8 + 6) = ?" },
    { alt: [{ kind: "reel", k: -3, a: 2, b: -4, trap: [-6, -12], ask: "Backward and 3 times as big!\n−3 × (2 − 4) = ?" }, { kind: "reel", k: -2, a: 4, b: -6, trap: [-8, -12], ask: "Backward and 2 times as big!\n−2 × (4 − 6) = ?" }, { kind: "reel", k: -4, a: 1, b: -3, trap: [-4, -12], ask: "Backward and 4 times as big!\n−4 × (1 − 3) = ?" }] }
  ],
}));
