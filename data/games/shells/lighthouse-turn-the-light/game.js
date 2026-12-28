// Lighthouse: Turn the Light. Skill 4.MD.C.5-2. A turn is a part of a circle, and an angle measures it.
// The known slip: cannot connect a turn to an angle.
Sidekick.game(Sidekick.shell({
  shell: "lighthouse",
  title: "Lighthouse: Turn the Light",
  emoji: "🌟",
  premise: "Sea friends sleep around the bay. Turn the light part of a circle to wake them!",
  outro: "A full turn is 360 degrees. A quarter turn is 90.",
  hint: "A full turn is 360 degrees. Cut the circle into equal parts.",
  tag: "turns_not_angles",
  rounds: [
    { kind: "turn", of: [1, 4], trap: 45 },
    { kind: "turn", of: [1, 2], trap: 90 },
    { kind: "turn", deg: 90, trap: 180 },
    { kind: "turn", deg: 270, trap: 90 },
    { alt: [{ kind: "turn", deg: 180, trap: 90 }, { kind: "turn", of: [3, 4], trap: 90 }, { kind: "turn", deg: 360, trap: 180 }] }
  ],
}));
