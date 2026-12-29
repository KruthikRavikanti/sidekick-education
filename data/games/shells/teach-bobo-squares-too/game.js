// Teach Bobo: Squares, Too! Skill 3.G.A.1-1. Squares are rectangles and rhombuses, and all of them are quadrilaterals.
// The known slip: a square is not a rectangle.
Sidekick.game(Sidekick.shell({
  shell: "teachbobo",
  title: "Teach Bobo: Squares, Too!",
  emoji: "🟦",
  premise: "Bobo goes to big school. He thinks a rectangle must be long and short. Is a square allowed in?",
  outro: "A square is a rectangle, and a rhombus, and a quadrilateral. Busy little shape!",
  hint: "Look at the rule for this shape. Which shape fits the rule but looks different?",
  tag: "square_is_not_a_rectangle",
  room: "school",
  rounds: [
    { shape: "rectangle", first: "rect blue big up", lessons: 2, feed: [0], trap: [1, 3],
      cards: ["square red small tip", "rect blue small tip", "trapz green big up", "rect yellow big up"],
      test: ["square green big up", "rect blue big tip", "trapz blue big up", "square blue small up", "ell blue big up"] },
    { shape: "quadrilateral", first: "square yellow big up", lessons: 2, feed: [3, 1], trap: [0, 4],
      cards: ["square green small tip", "kite pink big up", "penta yellow big up", "rect blue big tip", "rect yellow small up", "square red big up open"],
      test: ["trapz yellow big up", "rhomb yellow big up", "penta yellow big up", "rect red small up", "square yellow big up open"] },
    { shape: "rhombus", first: "rhomb pink big up", lessons: 2, feed: [4], trap: [0, 2],
      cards: ["rhomb green small tip", "rect pink big up", "rhomb pink small up", "kite pink big up", "square blue small up", "trapz blue small up"],
      test: ["square pink big tip", "rhomb pink small up", "kite pink big tip", "square red big up", "penta pink big up"] },
    { shape: "rectangle", first: "rect green small tip", lessons: 1, feed: [5], trap: [0],
      cards: ["rect pink big up", "rhomb pink big up", "rect green big up", "square green small tip", "trapz red small up", "square purple small up"],
      test: ["square green big tip", "rect red small tip", "ell green small tip", "rect green big up", "trapz green small tip"] },
    { alt: [
      { shape: "rhombus", first: "rhomb blue small up", lessons: 1, feed: [2], trap: [0],
        cards: ["rhomb red big tip", "rect red big up", "square yellow big up", "rhomb blue big up", "kite yellow big up", "square blue small up"],
        test: ["square blue small tip", "rhomb blue big tip", "rect blue small up", "rhomb green small up", "penta blue small up"] },
      { shape: "rectangle", first: "rect red big up", lessons: 1, feed: [3], trap: [1],
        cards: ["trapz blue big tip", "rect blue small tip", "square red big up", "square blue small tip", "rhomb red big up", "rect yellow big up"],
        test: ["square red big up", "rect green big up", "rect red small tip", "trapz red big up", "ell red big up"] },
      { shape: "quadrilateral", first: "rect purple big up", lessons: 1, feed: [4], trap: [2],
        cards: ["penta green small up", "rect purple small tip", "square green small up", "rect green big up", "rhomb green small tip", "square red big up open"],
        test: ["trapz purple big up", "square purple small up", "rect green big tip", "penta purple big up", "rect purple big up open"] }
    ] }
  ],
}));
