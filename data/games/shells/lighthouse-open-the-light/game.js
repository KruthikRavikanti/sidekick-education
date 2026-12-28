// Lighthouse: Open the Light. Skill 4.MD.C.5-1. An angle is two rays from one corner; its size is how wide they open.
// The known slip: longer rays make a bigger angle.
Sidekick.game(Sidekick.shell({
  shell: "lighthouse",
  title: "Lighthouse: Open the Light",
  emoji: "🌟",
  premise: "Grandpa Light opens his beam. Open yours just as wide. Long or short does not matter!",
  outro: "An angle is how wide the two rays open.",
  hint: "Two rays share one corner. Look at how wide they open, not how long they are.",
  tag: "longer_rays_bigger_angle",
  rounds: [
    { kind: "open", ref: 60, refLen: 26, a: 20, len: 14 },
    { kind: "open", goal: "bigger", ref: 50, refLen: 26, a: 30, len: 14, to: 70 },
    { kind: "open", ref: 110, refLen: 14, a: 150, len: 26, tilt: 12 },
    { kind: "open", goal: "smaller", ref: 80, refLen: 14, a: 120, len: 26, to: 50 },
    { alt: [{ kind: "open", ref: 90, refLen: 26, a: 40, len: 14, tilt: -10 }, { kind: "open", ref: 40, refLen: 14, a: 90, len: 26, tilt: 14 }, { kind: "open", ref: 120, refLen: 26, a: 70, len: 14 }] }
  ],
}));
