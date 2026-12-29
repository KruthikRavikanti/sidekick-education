// Box Studio: Fold It Shut. Skill 6.G.A.4-1. A net folds into a solid only when every face lands on its own side.
// The known slip: six squares must make a cube, even in one straight row.
Sidekick.game(Sidekick.shell({
  shell: "boxstudio",
  title: "Box Studio: Fold It Shut",
  emoji: "📦",
  premise: "The studio ships strange cargo in handmade boxes. Finish each flat net so it folds shut.",
  outro: "A net works when every face lands on its own side of the solid.",
  hint: "Pick a floor. Then ask which side each piece will become.",
  tag: "net_that_cannot_fold",
  bench: "fold",
  rounds: [
    { solid: "box", u: 13, o: [28, 93], fixed: [[1, 1, 1, 1], [1, 0, 1, 1], [1, 2, 1, 1], [1, 3, 1, 1], [0, 1, 1, 1]], loose: [{ s: [1, 1], home: [84, 84] }], solve: [[0, 2.5, 1.5]], trap: [[0, 1.5, 4.5]],
      ask: "One side is missing. Hang the square where it shuts the cube.", hint: "The floor has a wall on the left. What about the right?" },
    { solid: "box", u: 11, o: [6, 67], fixed: [[3, 0, 1, 1], [2, 0, 1, 1], [4, 0, 1, 1], [5, 0, 1, 1]], loose: [{ s: [1, 1], at: [1.5, 0.5] }, { s: [1, 1], at: [6.5, 0.5] }], solve: [[0, 2.5, 1.5], [1, 3.5, -0.5]], trap: [[0, 7.5, 0.5]],
      ask: "Six squares in a row do not close. Move the two end squares.", hint: "Four in a row go around. The other two are the lids, one above and one below." },
    { solid: "box", u: 8.6, o: [8, 78], fixed: [[1, 1, 3, 2], [1, 0, 3, 1], [1, 3, 3, 1], [0, 1, 1, 2], [4, 1, 1, 2]], loose: [{ s: [3, 2], home: [76, 40] }, { s: [2, 2], home: [68, 64] }, { s: [3, 1], home: [78, 84] }], solve: [[0, 2.5, 5]], trap: [[2, 2.5, 4.5]],
      ask: "This long box needs a lid. Which piece fits, and where?", hint: "The lid is the same size as the floor." },
    { solid: "pyramid", base: 2, slant: 1.7, u: 11.5, o: [24, 73], fixed: [[0, 0, 2, 2], [[0, 0], [0, 2], [-1.7, 1]], [[2, 0], [2, 2], [3.7, 1]]], loose: [{ tri: [2, 1.7], home: [84, 40] }, { tri: [2, 1.7], home: [84, 86] }, { s: [2, 2], home: [84, 63] }], solve: [[0, 1, 2.566667], [1, 1, -0.566667]], trap: [[0, 1, -0.566667], [2, 1, 3]],
      ask: "Now a pyramid with a square floor. Finish the net.", hint: "Every wall of a pyramid leans in to one tip." },
    { alt: [
      { solid: "box", u: 12, o: [26, 82], fixed: [[1, 1, 1, 1], [1, 0, 1, 1], [0, 0, 1, 1], [2, 1, 1, 1]], loose: [{ s: [1, 1], home: [14, 46] }, { s: [1, 1], home: [84, 84] }], solve: [[0, 2.5, 2.5], [1, 3.5, 2.5]], trap: [[0, 0.5, 1.5], [1, 2.5, 0.5]], ask: "Two squares are loose. Make a net that folds into a cube." },
      { solid: "box", u: 8.6, o: [8, 78], fixed: [[1, 1, 3, 2], [1, 0, 3, 1], [1, 3, 3, 1], [0, 1, 1, 2]], loose: [{ s: [1, 2], home: [62, 88] }, { s: [3, 2], home: [78, 40] }, { s: [2, 2], home: [82, 84] }], solve: [[0, 4.5, 2], [1, 2.5, 5]], trap: [[0, 4.5, 2], [2, 6, 2]], ask: "Two sides of this box are missing. Find them and hang them." },
      { solid: "wedge", u: 12, o: [20, 86], fixed: [[0, 1.5, 3, 1.5], [0, 0, 3, 1.5], [0, 3, 3, 1.5], [[0, 1.5], [0, 3], [-1.299038, 2.25]]], loose: [{ tri: [1.5, 1.299038], home: [86, 44] }, { s: [1.5, 1.5], home: [86, 74] }], solve: [[0, 3.433013, 2.25]], trap: [[1, 3.75, 2.25]], ask: "This one folds into a triangular prism. Finish the net." }] }
  ],
}));
