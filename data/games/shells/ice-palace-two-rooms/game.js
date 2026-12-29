// Ice Palace: Two Rooms. Skill 5.MD.C.5-3. The volume of a figure made of two boxes that do not overlap.
// The known slip: counting the cubes the two rooms share twice.
Sidekick.game(Sidekick.shell({
  shell: "icepalace",
  title: "Ice Palace: Two Rooms",
  emoji: "🏰",
  premise: "Every palace is two ice rooms stuck together. Fit a blue room and a pink room. Never count a cube twice!",
  outro: "Split the shape into two boxes that do not overlap. Then add their volumes.",
  hints: ["Pull each room over its own part only.", "Multiply wide, deep and tall for each room. Then add."],
  tag: "counts_overlap_twice",
  sky: 3,
  rounds: [
    { kind: "join", a: [2, 3], b: [2, 1], deep: 2, built: true, sum: false, rooms: ["hall", "hat room"], ask: "The blue hall is ready. Now pull the pink hat room!" },
    { kind: "join", a: [3, 2], b: [1, 4], deep: 2, sum: false, rooms: ["bedroom", "tower"] },
    { kind: "join", a: [4, 2], b: [2, 2], deep: 3, ask: "A snowball room and a towel room. How many cubes in all?" },
    { kind: "join", a: [2, 4], b: [4, 1], deep: 2, ask: "A slide tower with a long slide. How many cubes in all?" },
    { alt: [{ kind: "join", a: [3, 3], b: [2, 2], deep: 2, ask: "A kitchen next to a freezer. How many cubes in all?" }, { kind: "join", a: [2, 1], b: [3, 3], deep: 2, ask: "A dog room and a big ballroom. How many cubes in all?" }, { kind: "join", a: [1, 4], b: [4, 2], deep: 3, ask: "A chimney and a cozy house. How many cubes in all?" }] }
  ],
}));
