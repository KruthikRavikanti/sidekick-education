// Downhill: Night Groomer. Skill 8.EE.B.6-2. Lines through the origin have the rule y = mx.
// The known slip: adding instead of multiplying, such as y = x + 3 for a slope of 3.
Sidekick.game(Sidekick.shell({
  shell: "downhill",
  title: "Downhill: Night Groomer",
  emoji: "🌙",
  premise: "After dark the groomer drives any rule you give it. Write the rule that starts at (0, 0) and hits every gate.",
  outro: "A line through (0, 0) is y = mx. Each height is m times the distance.",
  hint: "Divide the height of a gate by how far over it is. That is the multiply wheel.",
  tag: "adds_instead_of_multiplies",
  rounds: [
    { kind: "groom", m: 3, at: [1, 2], trap: [1, 2] },
    { kind: "groom", m: 2.5, at: [2, 4], trap: [1, 3] },
    { kind: "groom", m: 0.5, at: [2, 6], trap: [2, 0] },
    { kind: "groom", m: 4, at: [1, 3], trap: [1, 3] },
    { alt: [{ kind: "groom", m: 1.5, at: [2, 6], trap: [1, 1] }, { kind: "groom", m: 3.5, at: [2], trap: [1, 5] }, { kind: "groom", m: 2, at: [3, 5], trap: [1, 3] }] }
  ],
}));
