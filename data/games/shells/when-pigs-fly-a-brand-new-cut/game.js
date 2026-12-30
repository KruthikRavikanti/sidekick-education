// When Pigs Fly: A Brand New Cut. Skill 1.G.A.3-1. Two and four equal shares of circles and rectangles.
// The slip: halves can be cut in one way only, straight down. A slanted or sideways cut through the middle is just as fair.
Sidekick.game(Sidekick.shell({
  shell: "pigsfly",
  title: "When Pigs Fly: A Brand New Cut",
  emoji: "🐷",
  premise: "Pigs jump with pieces of a picnic blanket. Cut it fair, and never the same way twice.",
  outro: "There are many ways to cut equal shares. Every share must get as much as the others.",
  hint: "The string must go through the middle. It may be slanted!",
  tag: "halves_only_one_way",
  rounds: [
    { cut: 2, shape: "rect", used: [0], cloth: 0 },
    { cut: 2, shape: "round", used: [0, 2], cloth: 1 },
    { cut: 4, shape: "rect", used: ["+"], cloth: 2, ask: "Now 4 pigs! Cut 4 equal shares a new way.", hint: "Turn both strings. Four triangles can be fair too!" },
    { cut: 2, shape: "square", used: [0, 2], cloth: 3 },
    { alt: [
      { cut: 2, shape: "rect", used: [0, 2, 1], cloth: 4, ask: "Three ways are on the line. Find one more way to cut halves!" },
      { cut: 2, shape: "square", used: [0, 3, 1], cloth: 5, ask: "Three ways are on the line. Find one more way to cut halves!" },
      { cut: 2, shape: "round", used: [0, 2, 3], cloth: 2, ask: "Three ways are on the line. Find one more way to cut halves!" }] }
  ],
  spares: [
    { cut: 2, shape: "square", used: [0], cloth: 1 },
    { cut: 2, shape: "rect", used: [2], cloth: 5 },
    { cut: 4, shape: "round", used: ["+"], cloth: 0, ask: "Now 4 pigs! Cut 4 equal shares a new way." },
    { cut: 4, shape: "square", used: ["+"], cloth: 4, ask: "Now 4 pigs! Cut 4 equal shares a new way." }
  ],
}));
