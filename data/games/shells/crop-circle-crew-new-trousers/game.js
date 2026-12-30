// Crop Circle Crew: New Trousers. Skill 8.G.A.1-2. Slides, turns and flips keep angle measures.
// The slip: adding how far a thing was turned to its own angle.
Sidekick.game(Sidekick.shell({
  shell: "cropcircle",
  title: "Crop Circle Crew: New Trousers",
  emoji: "👖",
  premise: "Zork spins through the wheat on his long legs. Then his new trousers must fit his step.",
  outro: "Slides, turns and flips never change an angle. How far it turned is a different number.",
  hint: "The mark in the wheat is wider than his step. Look at the two legs.",
  tag: "adds_the_turn_to_the_angle",
  rounds: [
    { kind: "legs", deg: 40, from: 200, moves: [{ turn: 90 }] },
    { kind: "legs", deg: 70, from: 190, moves: [{ flip: true }, { turn: 50 }] },
    { kind: "legs", deg: 30, from: 200, hide: true, moves: [{ turn: 110 }], hint: "The mark is his step and his turn together. Take the turn away." },
    { kind: "legs", deg: 60, from: 180, at: [4, 4], moves: [{ turn: 40 }, { slide: 8 }, { turn: 70 }] },
    { alt: [
      { kind: "legs", deg: 90, from: 195, hide: true, moves: [{ turn: 60 }] },
      { kind: "legs", deg: 20, from: 215, hide: true, moves: [{ turn: 90 }] },
      { kind: "legs", deg: 50, from: 190, hide: true, moves: [{ turn: 110 }] }] }
  ],
  spares: [
    { kind: "legs", deg: 50, from: 210, moves: [{ turn: 70 }] },
    { kind: "legs", deg: 30, from: 195, moves: [{ turn: 120 }] },
    { kind: "legs", deg: 80, from: 190, moves: [{ flip: true }, { turn: 30 }] },
    { kind: "legs", deg: 20, from: 200, moves: [{ flip: true }, { turn: 100 }] },
    { kind: "legs", deg: 80, from: 205, hide: true, moves: [{ turn: 50 }] },
    { kind: "legs", deg: 100, from: 185, hide: true, moves: [{ turn: 70 }] },
    { kind: "legs", deg: 40, from: 190, at: [4, 4], moves: [{ turn: 30 }, { slide: 8 }, { turn: 80 }] },
    { kind: "legs", deg: 50, from: 200, at: [4, 4], moves: [{ turn: 20 }, { slide: 7 }, { turn: 60 }] }
  ],
}));
