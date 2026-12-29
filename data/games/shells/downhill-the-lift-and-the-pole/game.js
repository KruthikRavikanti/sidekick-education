// Downhill: How Far in One?. Skill 8.EE.B.5-1. Graph a proportional relationship and read the unit rate as the slope.
// The known slip: giving the height at the flag, or at 0, in place of the height at 1.
Sidekick.game(Sidekick.shell({
  shell: "downhill",
  title: "Downhill: How Far in One?",
  emoji: "🚠",
  premise: "New lifts are going up. How far does each one climb in just one second?",
  outro: "The slope is the unit rate: how far up for every 1 over.",
  hint: "Look straight up from 1. How high is the rope there?",
  tag: "reads_y_value_as_rate",
  rounds: [
    { kind: "rate", to: [4, 10], given: true },
    { kind: "rate", to: [3, 12], given: true, story: "This lift goes through (0, 0) and (3, 12)." },
    { kind: "rate", to: [6, 3], teach: 1, story: "The baby lift goes 3 m up in 6 seconds." },
    { kind: "rate", to: [6, 9], x: "minutes", y: "cm of snow", story: "It snows 9 cm in 6 minutes.", q: "How much in 1 minute?" },
    { alt: [{ kind: "rate", to: [2, 7] }, { kind: "rate", to: [8, 12] }, { kind: "rate", to: [4, 2] }] }
  ],
}));
