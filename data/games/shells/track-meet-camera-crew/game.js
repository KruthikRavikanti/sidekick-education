// Track Meet: Camera Crew. Skill 6.SP.A.2-1. A distribution has a center, a spread and a shape.
// The known slip: describing only the highest value.
Sidekick.game(Sidekick.shell({
  shell: "trackmeet",
  title: "Track Meet: Camera Crew",
  emoji: "🎥",
  premise: "Your crew films the race in one shot. Show where the pack is, how far it spreads and its shape.",
  outro: "Describe data with its center, its spread and its shape, not with one value.",
  hint: "Center: where are most of them? Spread: the lowest and the highest.",
  tag: "only_highest_value",
  rounds: [
    { kind: "crew", name: "Test scores", vals: [70, 72, 75, 75, 78, 80, 98], lo: 66, hi: 100, tick: 5, near: 3, shape: "tail right", shapes: ["one hill", "two hills", "tail right"], ask: "Show the center, the spread and the shape of these scores." },
    { kind: "crew", vals: [11, 12, 12, 13, 13, 13, 14, 14, 15], lo: 6, hi: 20, tick: 2, near: 1, shape: "one hill", shapes: ["tail right", "flat", "one hill"], ask: "Lap times in seconds. Show center, spread and shape." },
    { kind: "crew", vals: [6, 6, 7, 7, 7, 8, 40], lo: 0, hi: 44, tick: 10, near: 2, shape: "tail right", shapes: ["one hill", "tail left", "flat", "tail right"], ask: "Ages at a party (one grandpa came). Film it.", hint: "Almost everyone is near 7. One value is far away." },
    { kind: "crew", vals: [52, 80, 84, 85, 85, 86, 88], lo: 48, hi: 92, tick: 10, near: 2, shape: "tail left", shapes: ["tail right", "one hill", "tail left", "flat"], ask: "Jump scores. Show center, spread and shape.", hint: "Here the far value is a low one. The tail points left." },
    { alt: [
      { kind: "crew", vals: [21, 22, 22, 23, 23, 24, 38], lo: 16, hi: 42, tick: 5, near: 1, shape: "tail right", shapes: ["flat", "one hill", "tail right", "tail left"], ask: "Minutes on the bus. Show center, spread and shape." },
      { kind: "crew", vals: [30, 33, 34, 35, 35, 35, 36, 37, 40], lo: 26, hi: 46, tick: 5, near: 1, shape: "one hill", shapes: ["tail right", "two hills", "one hill", "flat"], ask: "Throws in meters. Show center, spread and shape." },
      { kind: "crew", vals: [12, 40, 42, 43, 43, 44, 46], lo: 8, hi: 50, tick: 10, near: 2, shape: "tail left", shapes: ["one hill", "flat", "tail left", "two hills"], ask: "Pages read. Show center, spread and shape." }] }
  ],
}));
