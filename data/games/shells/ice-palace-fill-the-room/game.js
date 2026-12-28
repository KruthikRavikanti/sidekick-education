// Ice Palace: Fill the Room. Skill 5.MD.C.3-1. Volume is measured with unit cubes, area with flat squares.
// The known slip: covering a surface with squares when the question is how much the room holds.
Sidekick.game(Sidekick.shell({
  shell: "icepalace",
  title: "Ice Palace: Fill the Room",
  emoji: "🧊",
  premise: "Queen Brrr wants rooms packed with ice, right to the top. Squares cover. Cubes fill!",
  outro: "Volume is how much a box holds. We measure it in cubic units.",
  hints: ["Flat squares cover a floor. Cubes fill a room.", "Look at the top. Is there still air in the room?"],
  tag: "area_for_volume",
  sky: 0,
  rounds: [
    { kind: "unit" },
    { kind: "fill", size: [2, 2, 2] },
    { kind: "floor", size: [3, 2, 2] },
    { kind: "fill", size: [3, 2, 2], ask: "Find the volume of this room. Fill it up!" },
    { alt: [{ kind: "fill", size: [2, 3, 2], ask: "How much does this room hold?" }, { kind: "fill", size: [4, 2, 2], ask: "Find the volume of this room!" }, { kind: "fill", size: [3, 3, 2], ask: "How many cubic units is this room?" }] }
  ],
}));
