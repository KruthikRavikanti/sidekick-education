// Tightrope Circus: Hop to the Fraction. Skill 3.NF.A.2-2. Mark a/b by counting a lengths of 1/b from 0. The known slip: counting 0 as one.
Sidekick.game(Sidekick.shell({
  shell: "tightrope",
  title: "Tightrope Circus: Hop to the Fraction",
  emoji: "🩰",
  premise: "Ella hops from 0. Each hop is one equal space. Stop her at the right fraction!",
  outro: "Three fourths is three hops of one fourth, starting at 0.",
  hint: "Start at 0. Say \"one\" when she lands on the first knot.",
  tag: "starts_counting_at_zero",
  tent: "#6b2340",
  rounds: [
    { hop: [3, 4] },
    { hop: [2, 3] },
    { hop: [5, 6], own: true, teach: 1, hint: "Sixths: tie knots until there are 6 spaces. Then hop." },
    { hop: [5, 4], to: 2, hint: "Four hops bring her to 1. Then go on!" },
    { alt: [{ hop: [5, 8], own: true }, { hop: [4, 6], own: true }, { hop: [4, 4], own: true }] }
  ],
}));
