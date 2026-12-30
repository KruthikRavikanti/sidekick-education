// Diva on a Wire: Both Lights. Skill 8.EE.C.8-2. Solve a system by graphing, and estimate.
// The slip: taking the spots where the lines meet the x-axis for the solution.
Sidekick.game(Sidekick.shell({
  shell: "divawire",
  title: "Diva on a Wire: Both Lights",
  emoji: "🎭",
  premise: "Gloria sings only when both spotlights hit her. Aim the lights, then fly her in on her wire.",
  outro: "The solution is where both lines meet, not where a line meets the axis. Parallel lines have none.",
  hint: "Follow one light with your finger until it runs into the other one.",
  tag: "solution_on_the_axis",
  rounds: [
    { kind: "lights", a: [1, -1], b: [-1, 7] },
    { kind: "lights", a: [2, 0], b: [-1, 6], rings: { b: [1, 4] }, hint: "Put each x into the blue rule. That tells you how high the ring goes." },
    { kind: "lights", a: [1, -2], b: [-0.5, 6], rings: { b: [2, 6] }, ask: "The crossing is not on a grid corner. Estimate! Where does Gloria go?" },
    { kind: "lights", a: [1, 1], b: [1, -3], rings: { b: [4, 8] }, hint: "Look at both slopes. Do the lights ever get closer?" },
    { alt: [
      { kind: "lights", a: [2, -3], b: [-1, 8], rings: { a: [2, 5], b: [1, 6] }, ask: "Both lights are loose. Aim them, then estimate the solution." },
      { kind: "lights", a: [3, -6], b: [-1, 7], rings: { a: [2, 4], b: [1, 6] }, ask: "Both lights are loose. Aim them, then estimate the solution." },
      { kind: "lights", a: [2, -4], b: [-1, 9], rings: { a: [3, 6], b: [2, 8] }, ask: "Both lights are loose. Aim them, then estimate the solution." }] }
  ],
  spares: [
    { kind: "lights", a: [1, -2], b: [-1, 8] },
    { kind: "lights", a: [2, -4], b: [-1, 5] },
    { kind: "lights", a: [1, -1], b: [-1, 9], rings: { b: [2, 7] } },
    { kind: "lights", a: [3, 0], b: [-1, 8], rings: { b: [1, 5] } },
    { kind: "lights", a: [2, -2], b: [-1, 6], rings: { b: [1, 5] }, ask: "The crossing is not on a grid corner. Estimate! Where does Gloria go?" },
    { kind: "lights", a: [1, -1], b: [-2, 10], rings: { b: [1, 4] }, ask: "The crossing is not on a grid corner. Estimate! Where does Gloria go?" },
    { kind: "lights", a: [-1, 8], b: [-1, 4], rings: { b: [1, 3] } },
    { kind: "lights", a: [2, 0], b: [2, -6], rings: { b: [4, 6] } }
  ],
}));
