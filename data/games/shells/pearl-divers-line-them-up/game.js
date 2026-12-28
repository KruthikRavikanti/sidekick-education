// Pearl Divers: Line Them Up. Skill K.CC.C.6-2. Compare two groups by counting each.
// The known slip: the group with bigger things, or the one spread out wider, looks like more.
Sidekick.game(Sidekick.shell({
  shell: "pearldive",
  title: "Pearl Divers: Line Them Up",
  emoji: "👑",
  premise: "Huge pearls here, tiny pearls there. Line them up one by one, then crown the clam with more!",
  outro: "Count them. Big or small, each pearl is one.",
  hint: "Put the pearls in two lines. The line that sticks out has more.",
  tag: "bigger_things_look_like_more",
  sea: "coral",
  rounds: [
    { more: [4, 6], size: ["big", "small"], trap: "L" },
    { more: [8, 5], size: ["small", "big"], trap: "R" },
    { fewer: [5, 8], size: ["big", "small"], trap: "R" },
    { more: [6, 6], size: ["small", "big"], trap: "R" },
    { alt: [
      { more: [6, 9], size: ["big", "small"], trap: "L" },
      { more: [8, 7], size: ["small", "big"], trap: "R" },
      { fewer: [9, 7], size: ["small", "big"], trap: "L" }
    ] }
  ],
}));
