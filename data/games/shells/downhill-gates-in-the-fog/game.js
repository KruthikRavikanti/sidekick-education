// Downhill: Gates in the Fog. Skill 8.EE.B.6-1. Similar triangles show that slope is the same between any two points.
// The known slip: thinking the slope changes along the line, or using the same climb for a longer leg.
Sidekick.game(Sidekick.shell({
  shell: "downhill",
  title: "Downhill: Gates in the Fog",
  emoji: "⛷️",
  premise: "The run is one straight line, but fog hides the next gate. Find its height from the gates you can see.",
  outro: "Big step or small step, a straight line always has one slope.",
  hint: "How far up for every 1 over between the blue gates? Keep that going.",
  tag: "slope_changes_along_line",
  rounds: [
    { kind: "fog", gates: [[1, 1], [2, 2]], x: 5, trap: 3 },
    { kind: "fog", gates: [[1, 1], [2, 3]], x: 4, trap: 5 },
    { kind: "fog", gates: [[1, 1], [3, 2]], x: 9, trap: 3 },
    { kind: "fog", gates: [[0, 6], [2, 5]], x: 8, trap: 4 },
    { alt: [{ kind: "fog", gates: [[0, 1], [2, 2]], x: 8, trap: 3 }, { kind: "fog", gates: [[1, 0], [2, 2]], x: 4, trap: 4 }, { kind: "fog", gates: [[1, 6], [3, 5]], x: 9, trap: 4 }] }
  ],
}));
