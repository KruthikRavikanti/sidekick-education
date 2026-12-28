// Time Warp: How Far Apart. Skill 7.NS.A.1-4. The distance between two spots is the size of their difference. Film is never negative.
// The known slip: taking 4 from 9 for -4 and 9, or giving a negative distance.
Sidekick.game(Sidekick.shell({
  shell: "timewarp",
  title: "Time Warp: How Far Apart",
  emoji: "🎬",
  premise: "Two camera drones hover over the film set. Join them with a strip of film that is just long enough.",
  outro: "Distance is the size of the difference. It is never negative, from either end.",
  hints: ["Find 0 first. Are the drones on the same side of it?", "Two sides of 0: add the two steps to 0. Same side: take the smaller from the bigger."],
  tag: "signed_distance_slip",
  hour: "dusk",
  rounds: [
    { kind: "dist", a: -4, b: 9, trap: 5, ask: "The premiere banner hangs from two drones, at −4 and 9. How long is it?" },
    { kind: "dist", a: -2, b: -7, trap: 9, ask: "The stunt cable runs from −2 to −7. How long is it?" },
    { kind: "dist", a: 6, b: -5, fog: true, trap: 1, ask: "Fog! String safety lights from the drone at 6 to the one at −5. How long?" },
    { kind: "dist", a: -2.5, b: 4, step: 0.5, fog: true, trap: 1.5, ask: "The hero jumps from −2.5 to 4. How long must the zip line be?" },
    { alt: [{ kind: "dist", a: -3, b: 8, fog: true, trap: 5, ask: "Last cable of the day, from −3 to 8. How long is it?" }, { kind: "dist", a: -9, b: -3, fog: true, trap: 12, ask: "Last cable of the day, from −9 to −3. How long is it?" }, { kind: "dist", a: 7, b: -6, fog: true, trap: 1, ask: "Last cable of the day, from 7 to −6. How long is it?" }] }
  ],
}));
