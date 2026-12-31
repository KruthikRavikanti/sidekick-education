// Square Meal: Lunch Box Corners. Skill 8.G.B.6-2. Three sides tell if a triangle has a square corner: the longest side squared must be the other two squares together.
// The slip: the numbers are tested as they are written. 13² + 5² is not 12², so 13, 5, 12 goes to the dog.
Sidekick.game(Sidekick.shell({
  shell: "squaremeal",
  title: "Square Meal: Lunch Box Corners",
  emoji: "🧀",
  premise: "Wrapped cheese, a lunch box with square corners, and a mouse who needs a place to live.",
  outro: "Find the longest side first. Its square must be the other two squares together.",
  hint: "Which side is the longest? It stands alone, wherever it is written.",
  tag: "tests_the_sides_in_the_order_given",
  rounds: [
    { kind: "box", wedges: [[13, 5, 12], [4, 5, 6]] },
    { kind: "box", wedges: [[3, 4, 5], [10, 6, 8], [9, 7, 5]] },
    { kind: "box", packed: true, wedges: [[15, 17, 8], [7, 8, 11], [20, 12, 16]] },
    { kind: "box", wedges: [[1.5, 2.5, 2], [9, 10, 13], [9, 12, 15], [24, 25, 7]] },
    { alt: [
      { kind: "box", wedges: [[25, 20, 15], [9, 6, 7], [30, 34, 16], [14, 48, 50]] },
      { kind: "box", wedges: [[8, 9, 12], [29, 20, 21], [18, 30, 24], [5, 7, 8]] },
      { kind: "box", wedges: [[12, 35, 37], [26, 24, 10], [27, 45, 36], [11, 14, 9]] }
    ] }
  ],
  spares: [
    { kind: "box", wedges: [[6, 8, 11], [12, 20, 16]] },
    { kind: "box", wedges: [[34, 16, 30], [7, 9, 10]] },
    { kind: "box", packed: true, wedges: [[41, 9, 40], [15, 36, 39], [10, 15, 11]] },
    { kind: "box", wedges: [[4, 6, 8], [30, 50, 40], [28, 21, 35]] },
    { kind: "box", wedges: [[6.5, 2.5, 6], [8, 10, 13], [24, 51, 45], [33, 44, 55]] },
    { kind: "box", wedges: [[20, 48, 52], [40, 32, 24], [7, 12, 10], [60, 61, 11]] }
  ]
}));
