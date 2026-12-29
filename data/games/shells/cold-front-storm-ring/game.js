// Cold Front: Storm Ring. Skill 6.NS.C.7-3. Absolute value is a distance from 0, so it is measured, not made positive.
// The known slip: |-8| = -8, or picking the greater number as the one farther from 0.
Sidekick.game(Sidekick.shell({
  shell: "coldfront",
  title: "Cold Front: Storm Ring",
  emoji: "❄",
  premise: "The radio tower stands at 0. Grow the ring until it just reaches the city.",
  outro: "|x| asks one thing: how far from 0? Left or right does not matter.",
  hint: "Start at the tower. Count the steps out to the city, whichever side it is on.",
  tag: "absolute_value_not_a_distance",
  rounds: [
    { ring: [-8], trap: -8, names: ["Frosby"] },
    { ring: [-6, 4], trap: 4, names: ["Chillton", "Thawley"] },
    { spots: 5 },
    { ring: [-9, 7], trap: 7, names: ["Brrton", "Mildham"] },
    { alt: [
      { spots: 7 },
      { ring: [-10, 9], trap: 9, names: ["Brrton", "Thawley"] },
      { spots: 3 }
    ] }
  ]
}));
