// Constellation: Star Rover. Skill 5.G.A.1-1. The two axes, the origin and ordered pairs.
// The known slip: across and up trade places.
Sidekick.game(Sidekick.shell({
  shell: "constellation",
  title: "Constellation: Star Rover",
  emoji: "⭐",
  premise: "Roll the rover across, then beam up. Put the missing star where it belongs!",
  outro: "Across first, then up. The origin is (0, 0).",
  hint: "The first number is orange: roll across. The second is blue: beam up.",
  tag: "reverses_x_y",
  rounds: [
    { kind: "rover", to: [3, 5], sky: "crown" },
    { kind: "rover", to: [6, 4], sky: "fish" },
    { kind: "rover", to: [4, 0], sky: "kite", why: "The 0 comes second, so do not go up at all." },
    { kind: "rover", to: [0, 0], sky: "comet", from: [3, 2], trap: [1, 1], ask: "Drive home to the origin!" },
    { alt: [{ kind: "rover", to: [1, 7], sky: "crown" }, { kind: "rover", to: [7, 2], sky: "boat" }, { kind: "rover", to: [2, 4], sky: "house" }] }
  ],
}));
