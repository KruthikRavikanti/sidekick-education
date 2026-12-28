// Track Meet: Camera Crew. Skill 6.SP.A.2-1. A distribution has a center, a spread and a shape.
// The known slip: describing only the highest value.
Sidekick.game(Sidekick.shell({
  shell: "trackmeet",
  title: "Track Meet: Camera Crew",
  emoji: "🎥",
  premise: "Your crew films the race. Light up the crowd first, then learn to show the whole story in one shot.",
  outro: "Describe data with its center, its spread and its shape, not with one value.",
  hint: "Look for the crowd, not for the one who is far away.",
  tag: "only_highest_value",
  rounds: [
    { kind: "crew", name: "Test scores", vals: [70, 72, 75, 75, 78, 80, 98], lo: 66, hi: 100, tick: 5, near: 3, parts: ["center"] },
    { kind: "crew", name: "Lap times in seconds", vals: [11, 12, 12, 13, 13, 13, 14, 14, 15], lo: 8, hi: 24, tick: 2, near: 1, parts: ["center", "spread"], hint: "Center: where most of them are. Spread: from the lowest to the highest." },
    { kind: "crew", name: "Ages at a party (one grandpa came)", vals: [6, 6, 7, 7, 7, 8, 40], lo: 0, hi: 44, tick: 10, near: 2, teach: 1, shape: "tail right", shapes: ["one hill", "tail left", "flat", "tail right"], hint: "Almost everyone is near 7. One value is far away: a long tail." },
    { kind: "crew", name: "Jump scores", vals: [52, 80, 84, 85, 85, 86, 88], lo: 48, hi: 92, tick: 10, near: 2, shape: "tail left", shapes: ["tail right", "one hill", "tail left", "flat"], hint: "Here the far value is a low one. The tail points left." },
    { alt: [
      { kind: "crew", name: "Minutes on the bus", vals: [21, 22, 22, 23, 23, 24, 38], lo: 16, hi: 42, tick: 5, near: 1, shape: "tail right", shapes: ["flat", "one hill", "tail right", "tail left"] },
      { kind: "crew", name: "Throws in meters", vals: [30, 33, 34, 35, 35, 35, 36, 37, 40], lo: 26, hi: 50, tick: 5, near: 1, shape: "one hill", shapes: ["tail right", "two hills", "one hill", "flat"] },
      { kind: "crew", name: "Pages read", vals: [12, 40, 42, 43, 43, 44, 46], lo: 8, hi: 50, tick: 10, near: 2, shape: "tail left", shapes: ["one hill", "flat", "tail left", "two hills"] }] }
  ],
}));
