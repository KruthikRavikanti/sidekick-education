// Laser Harp: Parallel Rails. Skill 8.G.A.5-2. Parallel lines, one string across: which corners match, which add up to 180.
// The known slip: matching the wrong pair, or taking the 180 partner where the angles are equal.
Sidekick.game(Sidekick.shell({
  shell: "laserharp",
  title: "Laser Harp: Parallel Rails",
  emoji: "🎹",
  premise: "One string crosses two parallel rails of light. Know one angle and you know all eight.",
  outro: "Slide it, spin it: same size. Side by side: 180° together.",
  hint: "Slide the gold angle along the string to the other rail. Then look where the partner sits.",
  tag: "transversal_wrong_pair",
  rounds: [
    { rails: 110, known: "t0", find: "corresponding", trap: "glass", hint: "Same corner, other rail. The angle just slides along the string." },
    { rails: 70, known: "t3", find: "alternate", trap: "glass", hint: "Stay between the rails. Cross to the other side of the string." },
    { rails: 110, known: "t2", find: "sameside", tune: true, trap: 110, hint: "These two are not equal. Together they make 180°." },
    { rails: 65, known: "t0", find: "exterior", tilt: 8, tune: true, trap: 115, hint: "Slide it to the other rail, then turn it half way round." },
    { alt: [
      { rails: 72, known: "b1", find: "alternate", tune: true, trap: 72 },
      { rails: 118, known: "t3", find: "sameside", tune: true, tilt: -7, trap: 62 },
      { rails: 65, known: "b0", find: "corresponding", tune: true, tilt: 6, trap: 115 }
    ] }
  ],
}));
