// Clay Film: One Frame, One Spot. Skill 8.F.A.1-1. A function gives exactly one output for each input. The same output may come back.
// The known slip: thinking repeated outputs break the rule.
Sidekick.game(Sidekick.shell({
  shell: "clayfilm",
  title: "Clay Film: One Frame, One Spot",
  emoji: "🎬",
  premise: "Pose a lump of clay frame by frame, press Play, and watch your own film. Every frame needs Smudge in exactly one spot.",
  outro: "A function gives each input exactly one output. Outputs may repeat.",
  hints: ["Look up and down in one frame. Is there exactly one Smudge?", "Smudge may stand still. The same spot in two frames is fine."],
  tag: "repeated_outputs_break_the_rule",
  rounds: [
    { kind: "shoot", path: [0, 2, 2, 2, 5, 5], have: 1, script: true, trap: [0, 2, 3, 4, 5, 6], ask: "Smudge climbs a ladder and rests on the way. Shoot the script, frame by frame." },
    { kind: "fix", clay: [[1], [3, 5], [3], [3], [0, 4], [4]], path: [1, 3, 3, 3, 4, 4], trap: [[1], [3, 5], [], [], [0, 4], [4]], ask: "The cat walked over our film! Fix it so every frame has one Smudge." },
    { kind: "shoot", path: [4, 4, 4, 1, 1, 1], trap: [4, 3, 2, 1, 1, 1], ask: "Smudge is scared. It sits on 4 for frames 1 to 3, then hides on 1." },
    { kind: "fix", clay: [[2], [2], [], [1, 6], [6], [0, 3], [3]], path: [2, 2, 4, 6, 6, 3, 3], trap: [[2], [], [], [1, 6], [], [0, 3], []], ask: "Two films got glued together. Fix it so every frame has one Smudge." },
    { alt: [{ kind: "fix", clay: [[5], [5], [2, 5], [2], [], [0, 6], [6]], path: [5, 5, 5, 2, 1, 6, 6], trap: [[5], [], [2, 5], [], [], [0, 6], []], ask: "The festival is tonight and the film glitches! One Smudge in every frame." }, { kind: "fix", clay: [[0, 4], [4], [4], [], [1], [1, 3], [3]], path: [4, 4, 4, 2, 1, 1, 3], trap: [[0, 4], [], [], [], [1], [1, 3], [3]], ask: "The festival is tonight and the film glitches! One Smudge in every frame." }, { kind: "fix", clay: [[3], [], [3], [3, 6], [6], [6], [0, 2]], path: [3, 3, 3, 3, 6, 6, 0], trap: [[3], [], [], [3, 6], [6], [], [0, 2]], ask: "The festival is tonight and the film glitches! One Smudge in every frame." }] }
  ],
}));
