// Tiny House: The Real Size. Skill 7.G.A.1-1.
// Finding an actual length from a scale drawing: the tiny drawing is 10 long, the real thing is 5 times as long, and the child carries the plan upstairs and lays it end to end until the real length is there. Then the real thing is built: every 1 on the plan is 5 up there. Too short and Gran misses the seat, too long and it breaks through the wall.
// The known slip: using the scale backwards, dividing when the real thing is bigger
Sidekick.game(Sidekick.shell({
  shell: "tiny",
  title: "Tiny House: The Real Size",
  emoji: "🏠",
  premise: "The tiny family drew a plan. Carry it upstairs, lay it end to end, and build the real thing!",
  outro: "Each 1 on the drawing is the scale number in real life. Multiply.",
  hint: "The real one is longer. How many plans fit along it, end to end?",
  tag: "applies_scale_backwards",
  rounds: [
    { tiny: 10, scale: 5, trap: 2 },
    { tiny: 6, scale: 3, trap: 2 },
    { tiny: 8, scale: 4, trap: 2 },
    { tiny: 12, scale: 2, trap: 6 },
    { alt: [{ tiny: 9, scale: 3, trap: 3 }, { tiny: 8, scale: 2, trap: 4 }, { tiny: 12, scale: 6, trap: 2 }, { tiny: 15, scale: 5, trap: 3 }, { tiny: 20, scale: 4, trap: 5 }] }
  ],
}));
