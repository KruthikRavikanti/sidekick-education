// Mural Wall: The Sliding Proof. Skill 8.G.B.6-1. Why a² + b² = c²: same frame, same four tiles, same bare wall. And why only for right triangles.
// The known slip: knowing the rule by heart, but thinking it works for every triangle.
Sidekick.game(Sidekick.shell({
  shell: "muralwall",
  title: "Mural Wall: The Sliding Proof",
  emoji: "🟦",
  premise: "Four tiles, one square frame. Slide them around and an old, famous rule proves itself.",
  outro: "The tiles never change, so the bare wall never changes. That is the proof.",
  hint: "Pair up the tiles. Two of them make a rectangle.",
  tag: "pythagoras_memorized_no_meaning",
  rounds: [
    { slide: [3, 4], hint: "Push two tiles together until they make a rectangle. Do that twice." },
    { pour: [6, 8], trap: 196, why: "Add the two areas, not the two sides. 14 × 14 is far too much.", hint: "The blue square holds 36 and the green one 64. Pour both in." },
    { hinge: [3, 4], from: 120, trap: 60, hint: "Try the corner of a book. What angle does it have?" },
    { slide: [2, 5], ask: "New tiles, 2 by 5. Was that luck? Try to leave two squares bare again.", hint: "The bare squares must be 2 by 2 and 5 by 5." },
    { alt: [
      { pour: [5, 13], leg: true, trap: 194 },
      { pour: [5, 12], trap: 34 },
      { pour: [6, 10], leg: true, trap: 136 }
    ] }
  ],
}));
