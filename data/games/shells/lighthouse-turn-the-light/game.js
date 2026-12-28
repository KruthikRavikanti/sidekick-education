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
    { kind: "turn", of: [1, 4], trap: 45, ask: "Breakfast time! Turn the light {1/4} of a circle." },
    { kind: "turn", of: [1, 2], trap: 90, ask: "Swim class! Turn the light {1/2} of a circle." },
    { kind: "turn", deg: 90, trap: 180, ask: "Choir practice! Turn the light 90 degrees." },
    { kind: "turn", deg: 270, trap: 90, ask: "Pillow fight! Turn the light 270 degrees." },
    { alt: [{ kind: "turn", deg: 180, trap: 90, ask: "Moon party! Turn the light 180 degrees." }, { kind: "turn", of: [3, 4], trap: 90, ask: "Moon party! Turn the light {3/4} of a circle." }, { kind: "turn", deg: 360, trap: 180, ask: "Moon party! Turn the light 360 degrees." }] }
  ],
}));
