// Hype Index: Wrap the Cloud. Skill 8.SP.A.1-2. Positive, negative or none; linear or not; strong or weak.
// The known slip: calling a loose downward cloud "none".
Sidekick.game(Sidekick.shell({
  shell: "hypeindex",
  title: "Hype Index: Wrap the Cloud",
  emoji: "🌶️",
  premise: "Shape a glowing tube around the cloud of dots, as tight as it goes. Its shape tells you what the dots do.",
  outro: "Up is positive, down is negative, a bend is nonlinear. Loose is weak, and weak is not none.",
  hint: "Tilt it with the ends. Bend it with the middle. Then pull it tight.",
  tag: "weak_is_not_none",
  tone: 1,
  rounds: [
    { wrap: "up", seed: 2, trap: [0, 0, 2], why: "A blob holds anything. These dots climb, so tilt the tube with them." },
    { wrap: "down", loose: true, seed: 5, x: ["days", 10, 1] },
    { wrap: "arch", seed: 3, x: ["size", 16, 2], y: ["pairs sold", 100, 10], trap: [0, 0, 2], hint: "Middle sizes sell the most. One straight tilt cannot follow that." },
    { wrap: "none", seed: 1, x: ["size", 16, 2], y: ["hype", 10, 1], trap: [1, 0, 2], hint: "Look at the four corners. Are any of them empty?" },
    { alt: [
      { wrap: "down", loose: true, seed: 7, x: ["days", 10, 1] },
      { wrap: "up", loose: true, seed: 4 },
      { wrap: "soar", seed: 6, trap: [1, 0, 2] }
    ] }
  ],
}));
