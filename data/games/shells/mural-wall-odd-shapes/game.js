// Mural Wall: Odd Shapes. Skill 7.G.B.6-1. Area of a wall made of simple parts: add, halve a triangle, take out a window, never pay twice.
// The known slip: counting a shared part twice, or not halving a triangle.
Sidekick.game(Sidekick.shell({
  shell: "muralwall",
  title: "Mural Wall: Odd Shapes",
  emoji: "🎨",
  premise: "The city gave you five odd walls. Cover each one exactly once and buy just enough paint.",
  outro: "Cut it into simple parts. Pay for every part once.",
  hint: "Find the rectangles first. A triangle is half of one. A window is not painted.",
  tag: "composite_double_counts",
  rounds: [
    { cover: [["rect", 0, 0, 6, 4, "wall"], ["tri", 0, 4, 6, 3, "roof", 3]], trap: [[6, 4, 0], [6, 3, 0]], hint: "The roof fits in a 6 by 3 paper. Then cut it in half." },
    { cover: [["rect", 0, 4, 9, 3, "bar"], ["rect", 3, 0, 3, 4, "post"]], trap: [[9, 3, 0], [3, 7, 0]], why: "The post may only go up to the bar. Else you pay for that spot twice.", hint: "Stop the post where the bar begins." },
    { order: [["rect", 0, 0, 10, 10, "wall"], ["hole", 3, 3, 4, 5, "window"]], trap: 120, dims: [[10, 0, 0, 0], [0, 0, 0, 10], [3, 8, 7, 8], [7, 8, 7, 3]], why: "Nobody paints the window. Take it away from the wall.", hint: "Work out the whole wall. Then take away the window." },
    { order: [["rect", 0, 0, 9, 3, "low"], ["rect", 0, 3, 4, 4, "tower"], ["tri", 4, 3, 5, 4, "ramp", 0]], trap: 63, dims: [[9, 0, 0, 0], [0, 0, 0, 7], [9, 3, 9, 0], [0, 7, 4, 7]], why: "That is the whole box. The ramp is only half of its corner.", hint: "Three parts: the low wall, the tower and the ramp. The ramp is a triangle." },
    { alt: [
      { order: [["rect", 0, 0, 8, 5, "wall"], ["tri", 0, 5, 8, 4, "roof", 4]], trap: 72, dims: [[8, 0, 0, 0], [0, 0, 0, 5], [4, 5, 4, 9, 1]] },
      { order: [["rect", 0, 5, 10, 3, "bar"], ["rect", 4, 0, 2, 5, "post"]], trap: 46, dims: [[0, 8, 10, 8], [0, 5, 0, 8], [6, 0, 4, 0], [10, 8, 10, 0]] },
      { order: [["rect", 0, 0, 9, 8, "wall"], ["hole", 2, 2, 3, 4, "window"]], trap: 84, dims: [[9, 0, 0, 0], [0, 0, 0, 8], [2, 6, 5, 6], [5, 6, 5, 2]] }
    ] }
  ],
}));
