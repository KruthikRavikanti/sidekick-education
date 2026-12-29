// Spider Web: Tuck Them In. Skill GA-3-GSR.6.1-2. A right angle is a square corner, whichever way the shape is turned.
// The known slip: calling every corner a right angle.
Sidekick.game(Sidekick.shell({
  shell: "spiderweb",
  sky: "moon",
  title: "Spider Web: Tuck Them In",
  emoji: "🍃",
  premise: "Baby spiders sleep on square leaves. Find every corner where the leaf fits.",
  outro: "A right angle is a square corner. Many corners are not.",
  hint: "Do both edges of the leaf touch the twigs? Then it is a right angle.",
  tag: "every_corner_is_right",
  rounds: [
    { tuck: "rtri", trap: "all" },
    { tuck: "rtrap", trap: "all" },
    { tuck: "rect", tilt: 25, trap: [1, 3], hint: "The shape is turned. Try the leaf in every corner." },
    { tuck: "tri", trap: "all", hint: "Try the leaf in each corner. Maybe none of them fit." },
    { alt: [{ tuck: "house", tilt: 15, trap: "all" }, { tuck: "rtrap", tilt: 140, trap: "all" }, { tuck: "rtri", tilt: -60, trap: "all" }] }
  ],
}));
