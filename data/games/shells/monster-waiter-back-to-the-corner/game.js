// Monster Waiter: Back to the Corner. Skill 5.G.A.1-2. Locate points: every pair is counted from the origin.
// The slip: the next point is counted from the last one. After (2, 1), the pair (4, 3) lands at (6, 4).
Sidekick.game(Sidekick.shell({
  shell: "monsterwaiter",
  title: "Monster Waiter: Back to the Corner",
  emoji: "🌙",
  premise: "A foggy night at the castle hotel. Count Nelly's strokes and floors, and find each window in the dark.",
  outro: "Every ordered pair counts from the origin, (0, 0). It does not matter where you were before.",
  hint: "The pair tells how far from the corner. Where does she have to start?",
  tag: "counts_from_the_last_point",
  night: true,
  rounds: [
    { kind: "strokes", from: [2, 1], orders: [[4, 3]] },
    { kind: "strokes", orders: [[3, 2], [5, 1]] },
    { kind: "strokes", from: [4, 2], orders: [[2, 4]] },
    { kind: "strokes", orders: [[1, 5], [6, 0]] },
    { alt: [
      { kind: "strokes", orders: [[1, 2], [3, 1], [4, 2]] },
      { kind: "strokes", orders: [[3, 1], [2, 3], [2, 2]] },
      { kind: "strokes", orders: [[2, 2], [1, 3], [5, 1]] }
    ] }
  ],
  spares: [
    { kind: "strokes", from: [3, 1], orders: [[2, 5]] },
    { kind: "strokes", from: [1, 2], orders: [[7, 3]] },
    { kind: "strokes", from: [5, 1], orders: [[3, 4]] },
    { kind: "strokes", orders: [[4, 1], [3, 5]] },
    { kind: "strokes", orders: [[2, 5], [6, 1]] },
    { kind: "strokes", orders: [[4, 4], [0, 2]] }
  ]
}));
