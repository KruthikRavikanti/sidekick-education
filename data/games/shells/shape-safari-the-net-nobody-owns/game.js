// Shape Safari: The Net Nobody Owns. Skill 3.G.A.1-2. Make 4-sided shapes that are not squares, rectangles or rhombuses.
// The known slip: turning a rectangle and thinking it is something new.
Sidekick.game(Sidekick.shell({
  shell: "shapesafari",
  title: "Shape Safari: The Net Nobody Owns",
  emoji: "🐵",
  premise: "Three rangers collect squares, rectangles and rhombuses. Stretch a net that none of them can claim!",
  kind: "net",
  outro: "4 sides can make many shapes, not just squares.",
  hint: "Pull one corner away. Not all equal sides, not all square corners.",
  tag: "turns_a_rectangle",
  rounds: [
    { start: "square", sol: [[2, 7, 4]], trap: [[1, 7, 1], [2, 7, 4]] },
    { start: "turned", sol: [[2, 8, 4]], trap: [[0, 2, 0], [1, 6, 0], [2, 6, 2]] },
    { start: "rectangle", stuck: [0, 1], need: "corner", sol: [[2, 6, 4]], trap: [[2, 6, 4], [3, 1, 4]] },
    { start: "rhombus", need: "pair", sol: [[2, 7, 4], [3, 1, 0]], trap: [[0, 4, 1], [1, 6, 2], [2, 4, 3], [3, 2, 2]] },
    { alt: [
      { start: "square", stuck: [0], sol: [[2, 7, 3]], trap: [[1, 6, 1], [2, 6, 4]] },
      { start: "turned", stuck: [1], need: "pair", sol: [[3, 0, 1]], trap: [[0, 5, 1], [3, 4, 3]] },
      { start: "rectangle", stuck: [3], need: "corner", sol: [[1, 7, 1]], trap: [[1, 4, 1], [2, 4, 3]] }
    ] }
  ],
}));
