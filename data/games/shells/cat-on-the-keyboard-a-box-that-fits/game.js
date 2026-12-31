// Cat on the Keyboard: A Box That Fits. Skill 6.SP.B.4-3. Find the five numbers of a box plot in a list and see the box.
// The mistake: the median and the quartiles are taken from the list as it stands, without putting it in order first.
Sidekick.game(Sidekick.shell({
  shell: "napcat",
  title: "Cat on the Keyboard: A Box That Fits",
  emoji: "📦",
  premise: "Which nap is the middle one? Steve must know. Then he wants a box for the middle half of them.",
  outro: "First put the data in order. The box goes from Q1 to Q3, and the median is the line inside.",
  hint: "Which nap is really the middle one? Are the naps in order?",
  tag: "middle_of_the_messy_list",
  rounds: [
    { kind: "box", only: "median", naps: [20, 5, 30, 10, 45] },
    { kind: "box", naps: [40, 10, 25, 50, 10, 35, 20], hint: "Two naps of 10 minutes are two naps. Line them all up first." },
    { kind: "box", naps: [15, 50, 5, 30, 45, 22, 10, 35, 25, 55, 40], hint: "11 naps: 5 shorter ones, the median, 5 longer ones." },
    { kind: "box", naps: [50, 45, 30, 25, 20, 15, 5], hint: "This row is in order, but from long to short. Q1 belongs to the short naps." },
    { alt: [
      { kind: "box", naps: [35, 10, 50, 15, 5, 40, 20] },
      { kind: "box", only: "median", naps: [18, 42, 30, 12, 55, 24, 8, 36, 20] },
      { kind: "box", naps: [25, 45, 5, 15, 60, 30, 10] }
    ] }
  ],
  spares: [
    { kind: "box", only: "median", naps: [15, 40, 50, 25, 10] },
    { kind: "box", only: "median", naps: [35, 20, 5, 45, 25, 60, 10] },
    { kind: "box", naps: [20, 5, 30, 10, 45, 15, 25] },
    { kind: "box", naps: [14, 36, 20, 6, 48, 28, 10] },
    { kind: "box", naps: [40, 15, 30, 20, 55, 25, 35] },
    { kind: "box", naps: [25, 5, 40, 10, 60, 15, 50, 30, 20, 45, 35] },
    { kind: "box", naps: [12, 44, 8, 30, 52, 20, 36, 4, 26, 58, 16] }
  ]
}));
