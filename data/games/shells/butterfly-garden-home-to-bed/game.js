// Butterfly Garden: Home to Bed. Skill 2.OA.B.2-1. Sums of two one-digit numbers, fast: fill a ten, or know the double.
// The known slip: counting every dot on fingers, slow and easily one off (9 + 6 as 14).
Sidekick.game(Sidekick.shell({
  shell: "butterflygarden",
  garden: "sunset",
  title: "Butterfly Garden: Home to Bed",
  emoji: "🌷",
  premise: "Bedtime in the garden! Every butterfly has a flower with her total. Tap her and a dot hops over.",
  outro: "Fill a ten first, and you never have to count.",
  hint: "Tap her until one wing is full. A full wing is 10.",
  tag: "counts_every_fact",
  rounds: [
    { bugs: [[9, 2], [5, 5], [8, 4]], homes: [10, 11, 12, 13, 14], trap: [2, 11], peek: true },
    { bugs: [[9, 6], [7, 7], [8, 8]], homes: [13, 14, 15, 16, 17], trap: [0, 14], peek: true, ask: "The sun is going down! Which flower has her total?" },
    { bugs: [[8, 7], [6, 6], [6, 9]], homes: [12, 13, 14, 15, 16], trap: [0, 14], ask: "Two sisters share one flower! Who sleeps where?" },
    { bugs: [[9, 9], [0, 8], [7, 9]], homes: [8, 9, 16, 17, 18], trap: [2, 17], ask: "It is getting dark! Which flower has her total?" },
    { alt: [
      { bugs: [[7, 8], [9, 4], [5, 9]], homes: [12, 13, 14, 15, 16], trap: [0, 14], ask: "The last three! Tuck them in." },
      { bugs: [[6, 8], [9, 8], [7, 6]], homes: [13, 14, 15, 16, 17], trap: [1, 16], ask: "The last three! Tuck them in." },
      { bugs: [[8, 9], [5, 7], [8, 6]], homes: [12, 13, 14, 16, 17], trap: [1, 13], ask: "The last three! Tuck them in." }
    ] }
  ],
}));
