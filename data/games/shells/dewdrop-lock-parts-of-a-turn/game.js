// Dewdrop Lock: Parts of a Turn. Skill 4.MD.C.5-2. An angle is a part of a whole turn, and a whole turn is 360 degrees.
// The known slip: not knowing how a part of a turn and degrees go together.
Sidekick.game(Sidekick.shell({
  shell: "dewlock",
  sky: "moon",
  title: "Dewdrop Lock: Parts of a Turn",
  emoji: "💧",
  premise: "A flower sleeps inside a lock of glass. Spin the rings, then let the dewdrop fall!",
  outro: "A whole turn is 360 degrees. A quarter turn is 90, a half turn is 180.",
  hint: "Once around is 360 degrees. Share it into equal parts.",
  tag: "turns_and_degrees",
  rounds: [
    { part: [[1, 4]], step: 30, trap: [30] },
    { part: [[1, 2], [1, 4]], step: 45, trap: [90, 45] },
    { deg: [180, 120], step: 30, trap: [270, 90], teach: 1, hint: "How many times does 120 fit into 360? That many parts make a turn." },
    { part: [[1, 3], [3, 4], [1, 6]], step: 30, trap: [30, 90, 60] },
    { alt: [{ part: [[2, 3], [1, 2], [1, 4]], step: 30, trap: [120, 180, 90] }, { deg: [270, 60, 120], step: 30, trap: [240, 90, 150] }, { part: [[5, 6], [1, 3], [3, 4]], step: 30, trap: [150, 120, 270] }] }
  ],
}));
