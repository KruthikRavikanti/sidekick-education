// Time Warp: Flip the Whole Reel. Skill 7.NS.A.2-3. A number outside the brackets warps every clip inside, sign and all. Numbers multiplied can go in any order.
// The known slip: flipping the first clip and forgetting to flip the second.
Sidekick.game(Sidekick.shell({
  shell: "timewarp",
  title: "Time Warp: Flip the Whole Reel",
  emoji: "📼",
  premise: "The cut has two clips. A warp stretches and flips every clip in it. Build the new cut, sign and all.",
  outro: "The number outside multiplies everything inside, sign and all.",
  hints: ["The warp hits clip 1 and clip 2. A minus flips each arrow around.", "Multiply the size first. Then flip the arrow if the warp has a minus."],
  tag: "loses_sign_when_distributing",
  hour: "dawn",
  rounds: [
    { kind: "reel", k: -2, a: 3, b: -5, trap: [-6, -10], ask: "A dream scene: play it backward, 2 times as big. −2 × (3 − 5) = ?" },
    { kind: "reel", k: -3, a: -4, b: 2, trap: [12, 6], ask: "The giant wakes up: backward, 3 times as big. −3 × (−4 + 2) = ?" },
    { kind: "chain", f: [3, -8, -0.5], trap: -12, ask: "Two warps on one clip. Where does it end? (−8) × (−½) × 3 = ?" },
    { kind: "reel", k: -0.5, a: 8, b: -6, trap: [-4, -3], ask: "A tiny mirror world: backward, half the size. −½ × (8 − 6) = ?" },
    { alt: [{ kind: "reel", k: -3, a: 2, b: -4, trap: [-6, -12], ask: "The big finish: backward, 3 times as big. −3 × (2 − 4) = ?" }, { kind: "reel", k: -2, a: 4, b: -6, trap: [-8, -12], ask: "The big finish: backward, 2 times as big. −2 × (4 − 6) = ?" }, { kind: "reel", k: -4, a: 1, b: -3, trap: [-4, -12], ask: "The big finish: backward, 4 times as big. −4 × (1 − 3) = ?" }] }
  ],
}));
