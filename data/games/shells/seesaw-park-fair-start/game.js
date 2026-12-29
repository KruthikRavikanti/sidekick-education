// Seesaw Park: A Fair Start. Skill K.MD.A.2-1. Line up the ends first. Only then can you see which is longer or taller.
// The known slip: picking the one that sticks out farther without lining up the ends.
Sidekick.game(Sidekick.shell({
  shell: "seesawpark",
  title: "Seesaw Park: A Fair Start",
  emoji: "👑",
  premise: "Who is the longest caterpillar? Some of them start ahead! Line them all up, then give the crown.",
  kind: "line",
  mood: "noon",
  outro: "First line up the ends. Then look who is longest.",
  hint: "Slide every tail to the start line first. Then look at the heads.",
  tag: "ends_not_lined_up",
  rounds: [
    { cats: [[7, 0], [5, 4]], find: "longest" },
    { cats: [[6, 3], [8, 0], [5, 5]], find: "longest" },
    { cats: [[6, 0], [4, 3], [5, 0]], find: "shortest" },
    { tall: [[7, 2], [8, 0], [6, 3]], find: "tallest", hint: "Take every crate away. Then look at the heads." },
    { alt: [
      { cats: [[7, 1], [5, 4], [8, 0]], find: "longest" },
      { cats: [[5, 2], [6, 0], [7, 0]], find: "shortest" },
      { tall: [[6, 3], [8, 0], [7, 1]], find: "tallest" }
    ] }
  ],
}));
