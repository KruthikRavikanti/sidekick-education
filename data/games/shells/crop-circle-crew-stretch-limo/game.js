// Crop Circle Crew: Stretch Limo. Skill 8.G.A.1-1. Slides, turns and flips keep lines and lengths.
// The slip: adding how far a thing was moved to how long it is.
Sidekick.game(Sidekick.shell({
  shell: "cropcircle",
  title: "Crop Circle Crew: Stretch Limo",
  emoji: "🛸",
  premise: "Aliens press a plank through the wheat at night. Then it has to fit into their stretch limo.",
  outro: "Slides, turns and flips never change a length. How far it moved is a different number.",
  hint: "The mark in the wheat is longer than the plank. Look at the plank itself.",
  tag: "adds_the_slide_to_the_length",
  rounds: [
    { kind: "plank", len: 5, at: [2, 3], moves: [{ slide: 3 }] },
    { kind: "plank", len: 20, each: 5, at: [3, 1], up: true, moves: [{ turn: -90 }, { slide: 15 }] },
    { kind: "plank", len: 6, at: [3, 3], hide: true, moves: [{ slide: 4 }], hint: "The mark is the plank and the slide together. Take the slide away." },
    { kind: "plank", len: 3, at: [1, 1], moves: [{ slide: 6 }, { flip: 4 }, { slide: 2 }] },
    { alt: [
      { kind: "plank", len: 7.5, at: [2, 3], hide: true, moves: [{ slide: 3 }] },
      { kind: "plank", len: 4.5, at: [2, 4], hide: true, moves: [{ slide: 6.5 }] },
      { kind: "plank", len: 8.5, at: [1, 2], hide: true, moves: [{ slide: 4 }] }] }
  ],
  spares: [
    { kind: "plank", len: 6, at: [2, 4], moves: [{ slide: 4 }] },
    { kind: "plank", len: 3, at: [9, 3], moves: [{ slide: -5 }] },
    { kind: "plank", len: 15, each: 3, at: [2, 1], up: true, moves: [{ turn: -90 }, { slide: 12 }] },
    { kind: "plank", len: 2, at: [4, 3], up: true, moves: [{ turn: -90 }, { slide: 6 }] },
    { kind: "plank", len: 3, at: [4, 3], hide: true, moves: [{ slide: 5 }] },
    { kind: "plank", len: 9, at: [1, 4], hide: true, moves: [{ slide: 4 }] },
    { kind: "plank", len: 4, at: [2, 1], moves: [{ slide: 5 }, { flip: 4 }, { slide: 3 }] },
    { kind: "plank", len: 6, at: [1, 2], moves: [{ slide: 2 }, { flip: 4 }, { slide: 3 }] }
  ],
}));
