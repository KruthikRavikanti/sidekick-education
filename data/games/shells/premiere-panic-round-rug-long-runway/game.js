// Premiere Panic: Round Rug, Long Runway. Skill 7.G.B.4-3. Where the area formula comes from: wedges in a row make a near-rectangle, πr long and r wide.
// The mistake: the runway is taken to be as long as the whole rim, 2πr. But half of the wedges point the other way.
Sidekick.game(Sidekick.shell({
  shell: "premierepanic",
  title: "Premiere Panic: Round Rug, Long Runway",
  emoji: "🎬",
  premise: "The only red carpet in town is round. Cut it into wedges, zip them into a runway, and park the limo where it ends.",
  outro: "Half the rim long, one radius wide: πr × r = πr².",
  hint: "Half of the wedges point up, half point down. How much of the gold rim lies on one edge?",
  tag: "base_is_the_whole_way_round",
  rounds: [
    { kind: "carpet", r: 3 },
    { kind: "carpet", r: 5, wide: true },
    { kind: "trim", r: 4 },
    { kind: "carpet", r: "r", wide: true },
    { alt: [
      { kind: "carpet", r: 6, wide: true, pi: true },
      { kind: "carpet", r: 8, wide: true, pi: true },
      { kind: "trim", r: 10, pi: true }
    ] }
  ],
  spares: [
    { kind: "carpet", r: 9 },
    { kind: "carpet", r: 7 },
    { kind: "carpet", r: 11, wide: true },
    { kind: "carpet", r: 1, wide: true },
    { kind: "carpet", r: 10, wide: true, pi: true },
    { kind: "trim", r: 7 },
    { kind: "carpet", r: 12, wide: true, pi: true },
    { kind: "carpet", r: 4, wide: true, pi: true }
  ]
}));
