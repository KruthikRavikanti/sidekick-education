// Teach Bobo: What Is a Triangle? Skill 1.G.A.1-1. What makes a shape what it is (sides, closed) and what does not (color, size, turn).
// The known slip: a small one or a red one is a different shape.
Sidekick.game(Sidekick.shell({
  shell: "teachbobo",
  title: "Teach Bobo: What Is a Triangle?",
  emoji: "👾",
  premise: "Baby monster Bobo thinks all triangles are red. You are his teacher! Feed him shapes, then test him.",
  outro: "Three straight sides, all closed. That makes a triangle, in any color, size or turn.",
  hint: "Feed him one that looks different from the first one. The rule must still fit!",
  tag: "color_or_size_defines_shape",
  room: "nursery",
  rounds: [
    { shape: "triangle", first: "tri red big up", lessons: 2, feed: [0], trap: [1, 3],
      cards: ["tri blue small tip", "tri red big up", "square blue big up", "tri red small up"],
      test: ["tri green small tip", "tri red big up", "square red big up", "thin yellow big up", "tri red big up open"] },
    { shape: "triangle", first: "tri yellow small up", lessons: 2, feed: [3, 1], trap: [0, 5],
      cards: ["tri yellow small up", "thin green big up", "tri pink big up open", "right blue small tip", "penta yellow small up", "tri yellow big up"],
      test: ["right pink small up", "penta yellow big up", "tri yellow big tip", "tri yellow small up open", "thin yellow small tip"] },
    { shape: "square", first: "square blue big up", lessons: 2, feed: [1], trap: [2, 3],
      cards: ["rect red big up", "square green small tip", "square blue small up", "square pink big up", "square yellow big tip", "rect blue small up"],
      test: ["square pink big tip", "rect blue big up", "square red small up", "penta blue big up", "square blue small tip"] },
    { shape: "triangle", first: "right green small up", lessons: 1, feed: [2], trap: [1],
      cards: ["square red big tip", "tri red small up", "thin purple big tip", "tri green big up", "tri yellow big tip open", "right green small tip"],
      test: ["tri blue big up", "right green small tip", "tri green small up open", "thin red small up", "square green small up"] },
    { alt: [
      { shape: "square", first: "square red small tip", lessons: 1, feed: [3], trap: [0],
        cards: ["square blue small tip", "rect blue big up", "square red small tip", "square green big up", "square red big tip", "penta green big up"],
        test: ["square yellow big tip", "rect red small tip", "square pink small up", "square red big up", "penta red small up"] },
      { shape: "triangle", first: "thin blue small tip", lessons: 1, feed: [4], trap: [1],
        cards: ["rect yellow big up", "tri blue small tip", "tri blue big tip", "tri red big up open", "right red big up", "thin pink small tip"],
        test: ["tri green small tip", "thin blue big tip", "square blue small tip", "right blue small up", "thin blue small tip open"] },
      { shape: "triangle", first: "tri pink big up", lessons: 1, feed: [0], trap: [3],
        cards: ["thin yellow small tip", "tri pink big tip", "square yellow small tip", "right green big up", "tri pink small up", "tri blue small tip open"],
        test: ["thin blue big up", "tri pink small up", "penta pink big up", "tri pink big up open", "right pink big tip"] }
    ] }
  ],
}));
