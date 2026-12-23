// Tiny House: The Real Size. Skill 7.G.A.1-1.
// Finding an actual length from a scale drawing: the tiny drawing is 10 long, the real thing is 5 times as long, and the child dials the real length while the big bar grows.
// The known slip: using the scale backwards, dividing when the real thing is bigger
Sidekick.game(Sidekick.shell({
  shell: "tiny",
  title: "Tiny House: The Real Size",
  emoji: "🏠",
  premise: "The tiny family drew a plan. Every 1 on it stands for more in the big house. How long is the real thing?",
  outro: "Each 1 on the drawing is the scale number in real life. Multiply.",
  hint: "One block on the drawing is how many up there? Now do that for every block.",
  tag: "applies_scale_backwards",
  rounds: [
    { tiny: 10, scale: 5, trap: 2 },
    { tiny: 6, scale: 3, trap: 2 },
    { tiny: 8, scale: 4, trap: 2 },
    { tiny: 12, scale: 2, trap: 6 },
    { alt: [{ tiny: 9, scale: 3, trap: 3 }, { tiny: 8, scale: 2, trap: 4 }, { tiny: 12, scale: 6, trap: 2 }, { tiny: 15, scale: 5, trap: 3 }, { tiny: 20, scale: 4, trap: 5 }] }
  ],
}));
