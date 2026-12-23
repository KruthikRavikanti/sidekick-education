// Fence the Farm: Count the Squares. Skill 3.MD.C.6-1.
// Area is the count of unit squares that cover a shape: every pen is at least 3 squares deep, so there are squares in the middle that touch no edge and the child has to count them too.
// The known slip: counting only the squares along the edges
Sidekick.game(Sidekick.shell({
  shell: "fence",
  title: "Fence the Farm: Count the Squares",
  emoji: "🐑",
  premise: "The pen needs grass all over, not only at the edge. Buy one square of grass for every square.",
  outro: "Area is every square inside, the middle ones too.",
  hint: "Count one row of squares. Then count every row, the middle ones too.",
  tag: "counts_only_the_edge",
  rounds: [
    { inside: [4, 3], trap: 10 },
    { inside: [5, 3], trap: 12 },
    { inside: [4, 4], trap: 12 },
    { inside: [6, 3], trap: 14 },
    { alt: [{ inside: [5, 4], trap: 14 }, { inside: [7, 3], trap: 16 }, { inside: [6, 4], trap: 16 }, { inside: [8, 3], trap: 18 }, { inside: [5, 5], trap: 16 }] }
  ],
}));
