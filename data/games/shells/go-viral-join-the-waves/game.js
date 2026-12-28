// Go Viral: Join the Waves. Skill 8.EE.A.1-1. Multiplying powers of one number adds the waves, dividing takes waves away.
// The known slip: multiplying or dividing the exponents.
Sidekick.game(Sidekick.shell({
  shell: "govival",
  title: "Go Viral: Join the Waves",
  emoji: "💗",
  premise: "Every wave of sharing is one frame of film. Join the strips, or undo a few frames.",
  outro: "Same base: add the exponents to multiply, subtract them to divide.",
  hint: "Count frames. A number with no exponent is one single frame.",
  tag: "multiplies_the_exponents",
  rounds: [
    { join: [3, 2, 4], trap: [3, 8] },
    { over: [5, 6, 2], trap: [5, 3] },
    { join: [2, 5, 1], trap: [2, 5], why: "A 2 on its own is one wave. So there is one more frame." },
    { over: [10, 6, 5], trap: [1, 1], why: "Only the waves are undone. The base stays 10." },
    { alt: [
      { join: [4, 3, 3], trap: [4, 9] },
      { over: [7, 8, 2], trap: [7, 4] },
      { join: [6, 2, 5], trap: [6, 10] }
    ] }
  ]
}));
