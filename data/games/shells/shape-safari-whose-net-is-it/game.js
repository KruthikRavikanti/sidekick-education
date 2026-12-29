// Shape Safari: Whose Net Is It? Skill 3.G.A.1-1. Squares, rectangles and rhombuses are all quadrilaterals, and a square is also a rectangle.
// The known slip: thinking a square is not a rectangle.
Sidekick.game(Sidekick.shell({
  shell: "shapesafari",
  title: "Shape Safari: Whose Net Is It?",
  emoji: "🦏",
  premise: "Rhino collects rectangles. Rabbit collects rhombuses. Squirrel collects squares. Make each net for the right ones!",
  kind: "net",
  outro: "A square is a rectangle and a rhombus too.",
  hint: "Rhino checks for 4 square corners. Rabbit checks for 4 equal sides.",
  tag: "square_is_not_a_rectangle",
  rounds: [
    { start: "square", want: ["rectangle"], sol: [[1, 7, 1], [2, 7, 4]], trap: [[1, 4, 1], [2, 4, 3], [3, 2, 3]] },
    { start: "rectangle", want: ["rhombus"], sol: [[0, 4, 0], [1, 7, 2], [2, 4, 4], [3, 1, 2]], trap: [[0, 2, 1], [1, 5, 1], [2, 5, 4], [3, 2, 4]] },
    { start: "rhombus", want: ["square", "rectangle", "rhombus"], sol: [[1, 6, 2], [3, 2, 2]], trap: [[0, 3, 1], [1, 7, 1], [2, 7, 3], [3, 3, 3]] },
    { start: "turned", want: ["square", "rectangle", "rhombus"], sol: [[0, 5, 1], [3, 4, 3]], trap: [[0, 2, 0], [1, 6, 0], [2, 6, 2]], ask: "Rhino and Rabbit both want this one. Make one net for both!" },
    { alt: [
      { start: "square", stuck: [0], want: ["rhombus"], sol: [[1, 4, 2], [3, 3, 3]], trap: [[1, 6, 1], [2, 6, 4]] },
      { start: "rhombus", want: ["rectangle"], sol: [[0, 3, 1], [1, 7, 1], [2, 7, 3], [3, 3, 3]], trap: [[1, 6, 2], [3, 2, 2]] },
      { start: "rectangle", stuck: [0, 3], want: ["square", "rectangle", "rhombus"], sol: [[1, 3, 1], [2, 3, 3]], trap: [[1, 5, 1], [2, 5, 3]] }
    ] }
  ],
}));
