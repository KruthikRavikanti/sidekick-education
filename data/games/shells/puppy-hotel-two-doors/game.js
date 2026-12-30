// Puppy Hotel: Two Doors. Skill K.OA.A.2-1. Add to and take from within 10, told in pictures only.
// The known slip: the child adds whenever there are two numbers.
Sidekick.game(Sidekick.shell({
  shell: "puppyhotel",
  title: "Puppy Hotel: Two Doors",
  emoji: "🐶",
  premise: "Pups check in at the front door and go home by the back door. Who sleeps here tonight?",
  outro: "Look what happens in the pictures. Do they come, or do they go?",
  hint: "Look at the arrow in the second picture. Do the pups come or go?",
  tag: "wrong_math_for_the_story",
  place: "front",
  rounds: [
    { kind: "doors", a: 5, b: 3, way: "out", by: "🚗", trap: 8 },
    { kind: "doors", a: 5, b: 3, way: "in", by: "🚌", trap: 2 },
    { kind: "doors", a: 8, b: 2, way: "out", by: "🚌", trap: 10 },
    { kind: "doors", a: 5, b: 2, way: "in", by: "🚗", trap: 3 },
    { alt: [
      { kind: "doors", a: 7, b: 3, way: "out", by: "🚗", trap: 10 },
      { kind: "doors", a: 7, b: 2, way: "out", by: "🚌", trap: 9 },
      { kind: "doors", a: 9, b: 1, way: "out", by: "🚗", trap: 10 }
    ] }
  ],
  spares: [
    { kind: "doors", a: 8, b: 1, way: "out", by: "🚌", trap: 9 },
    { kind: "doors", a: 6, b: 4, way: "out", by: "🚗", trap: 10 },
    { kind: "doors", a: 4, b: 6, way: "in", by: "🚗", trap: 2 },
    { kind: "doors", a: 2, b: 6, way: "in", by: "🚌", trap: 4 }
  ],
}));
