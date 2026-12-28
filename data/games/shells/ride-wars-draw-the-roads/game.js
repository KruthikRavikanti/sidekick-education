// Ride Wars: Draw the Roads. Skill 8.EE.C.8-2. Solve a system by graphing, and estimate.
// The known slip: reading the crossing the other way round, (3, 2) for (2, 3).
Sidekick.game(Sidekick.shell({
  shell: "ridewars",
  title: "Ride Wars: Draw the Roads",
  emoji: "🗺️",
  premise: "The map lost both roads. Tilt each one to fit its rule, then pin the spot where they cross.",
  outro: "Lines cross at the solution. Parallel lines have none.",
  hint: "From the crossing, go straight down for x and straight across for y.",
  tag: "misreads_intersection",
  rounds: [
    { kind: "draw", p: [1, 1], t: [-1, 5], trap: [3, 2] },
    { kind: "draw", p: [2, 1], t: [-1, 7], trap: [5, 2] },
    { kind: "draw", p: [2, 1], t: [2, 5], trap: [3, 7] },
    { kind: "draw", p: [1, 2], t: [-1, 7], trap: [4.5, 2.5] },
    { alt: [{ kind: "draw", p: [3, 1], t: [1, 6], trap: [2, 8] }, { kind: "draw", p: [1, 0], t: [-1, 6], trap: [2, 3] }, { kind: "draw", p: [-1, 6], t: [-1, 10], trap: [4, 4] }] }
  ],
}));
