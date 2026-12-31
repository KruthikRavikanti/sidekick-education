// Endless Otto: No End in Sight. Skill 4.G.A.1-1. Lines, rays and segments are told apart by their ends.
// The slip: thinking that a line has two ends, because the drawing of it stops somewhere.
Sidekick.game(Sidekick.shell({
  shell: "endlessotto",
  title: "Endless Otto: No End in Sight",
  emoji: "🐶",
  premise: "Otto is a very long dog. Tickle his nose, and he sneezes himself out of the picture!",
  outro: "Long is not forever. A line has no ends at all.",
  hint: "Count the ends that you can see. How many should there be?",
  tag: "a_line_has_two_ends",
  rounds: [
    { kind: "dogs", dogs: [{ at: { A: -26, B: 0, C: 26 }, start: ["A", "B"], make: ["line", "A", "B"], tilt: -5 }] },
    { kind: "dogs", dogs: [{ at: { A: -24, B: 20 }, start: [null, null], make: ["segment", "A", "B"], tilt: 4 }, { at: { C: -20, D: 24 }, start: ["C", null], make: ["line", "C", "D"], tilt: -6 }] },
    { kind: "dogs", dogs: [{ at: { E: -28, F: 12 }, start: ["E", "F"], make: ["line", "E", "F"], tilt: -7 }, { at: { G: -14, H: 24 }, start: ["G", "H"], make: ["ray", "G", "H"], tilt: 5 }], hint: "A ray starts at its first letter. It has one end." },
    { kind: "dogs", dogs: [{ at: { J: -26, K: 16 }, start: [null, null], make: ["ray", "K", "J"], tilt: 3 }, { at: { L: -32, M: 0, N: 26 }, start: ["L", "M"], make: ["line", "L", "N"], tilt: -4 }, { at: { P: -18, Q: 22 }, start: [null, "Q"], make: ["segment", "P", "Q"] }], hint: "Ray KJ starts at K and runs past J. Which way is that?" },
    { alt: [
      { kind: "dogs", dogs: [{ at: { R: -22, S: 24 }, start: ["R", "S"], make: ["ray", "R", "S"], tilt: -4 }, { at: { T: -26, U: 18 }, start: ["T", null], make: ["segment", "T", "U"], tilt: 4 }, { at: { V: -30, W: -4, X: 28 }, start: ["W", "X"], make: ["line", "V", "W"] }] },
      { kind: "dogs", dogs: [{ at: { A: -30, B: -4, C: 28 }, start: ["B", "C"], make: ["line", "A", "C"], tilt: 4 }, { at: { D: -24, E: 14 }, start: ["D", "E"], make: ["ray", "E", "D"], tilt: -3 }, { at: { F: -12, G: 26 }, start: [null, null], make: ["segment", "F", "G"], tilt: 2 }] },
      { kind: "dogs", dogs: [{ at: { H: -16, J: 20 }, start: ["H", null], make: ["segment", "H", "J"], tilt: -3 }, { at: { K: -28, L: -2, M: 24 }, start: ["K", "L"], make: ["line", "L", "M"], tilt: 5 }, { at: { N: -24, P: 18 }, start: [null, "P"], make: ["ray", "N", "P"], tilt: -2 }] }] }
  ],
  spares: [
    { kind: "dogs", dogs: [{ at: { P: -30, Q: -6, R: 22 }, start: ["Q", "R"], make: ["line", "P", "Q"], tilt: 6 }] },
    { kind: "dogs", dogs: [{ at: { S: -22, T: 6, U: 30 }, start: ["S", "T"], make: ["line", "S", "T"], tilt: 0 }] },
    { kind: "dogs", dogs: [{ at: { M: -26, N: 18 }, start: [null, "N"], make: ["line", "M", "N"], tilt: 5 }, { at: { P: -16, Q: 26 }, start: [null, null], make: ["segment", "P", "Q"], tilt: -4 }] },
    { kind: "dogs", dogs: [{ at: { R: -20, S: 22 }, start: ["R", "S"], make: ["ray", "S", "R"], tilt: -5 }, { at: { T: -28, U: 10 }, start: ["T", "U"], make: ["line", "T", "U"], tilt: 6 }] },
    { kind: "dogs", dogs: [{ at: { V: -18, W: 26 }, start: [null, null], make: ["segment", "V", "W"], tilt: 3 }, { at: { X: -26, Y: 12 }, start: ["X", "Y"], make: ["ray", "X", "Y"], tilt: -4 }, { at: { A: -28, B: 4, C: 30 }, start: ["A", "B"], make: ["line", "B", "C"], tilt: 2 }] },
    { kind: "dogs", dogs: [{ at: { D: -30, E: -6, F: 24 }, start: ["E", "F"], make: ["line", "D", "F"], tilt: -4 }, { at: { G: -22, H: 24 }, start: ["G", null], make: ["segment", "G", "H"], tilt: 3 }, { at: { J: -24, K: 16 }, start: [null, null], make: ["ray", "J", "K"] }] }
  ],
}));
