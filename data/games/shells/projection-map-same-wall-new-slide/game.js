// Projection Map: Same Wall, New Slide. Skill 7.G.A.1-3. The real thing stays the same size, so when each cm stands for more, the drawing shrinks. Both sides change by the same number.
// The known slip: changing one side only, or changing it the other way.
Sidekick.game(Sidekick.shell({
  shell: "projection",
  title: "Projection Map: Same Wall, New Slide",
  emoji: "🎞️",
  premise: "New projector, new scale. Redraw the slide so the picture on the wall stays exactly the same.",
  outro: "The real size never changes. Every side of the drawing changes by the same number.",
  hints: ["First find the real size: slide length times the old scale.", "Then divide the real size by the new scale. Do both sides."],
  tag: "changes_one_dimension",
  rounds: [
    { kind: "rescale", w: 6, h: 3, from: 2, to: 3, trap: [4, 3], ask: "The old lamp broke! The new one needs 1 cm : 3 m, not 1 cm : 2 m. Redraw it." },
    { kind: "rescale", w: 10, h: 6, from: 50, to: 100, ratio: true, trap: [5, 6], ask: "The printer only takes small paper. Redraw it at 1 : 100, not 1 : 50." },
    { kind: "rescale", w: 4, h: 2, from: 6, to: 4, trap: [6, 2], ask: "The artist wants more detail. Redraw it at 1 cm : 4 m, not 1 cm : 6 m." },
    { kind: "rescale", w: 5, h: 3, from: 4, to: 8, step: 0.5, trap: [2.5, 3], ask: "It has to fit on a postcard. Redraw it at 1 cm : 8 m, not 1 cm : 4 m." },
    { alt: [{ kind: "rescale", w: 9, h: 6, from: 2, to: 3, trap: [6, 6], ask: "Last slide of the night. Redraw it at 1 cm : 3 m, not 1 cm : 2 m." }, { kind: "rescale", w: 3, h: 2, from: 6, to: 3, unit: "in|ft", trap: [6, 2], ask: "Last slide of the night. Redraw it at 1 in : 3 ft, not 1 in : 6 ft." }, { kind: "rescale", w: 8, h: 4, from: 5, to: 10, trap: [4, 4], ask: "Last slide of the night. Redraw it at 1 cm : 10 m, not 1 cm : 5 m." }] }
  ],
}));
