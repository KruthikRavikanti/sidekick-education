// Sardine Station: Hold My Place. Skill 5.NBT.B.6-1. 2,448 ÷ 24 = 102: one train of 100 tins, no train of 10, 2 single tins.
// The slip: no tens, so nothing is written there. 1 and 2 close up to 12.
Sidekick.game(Sidekick.shell({
  shell: "sardinestation",
  title: "Sardine Station: Hold My Place",
  emoji: "🐡",
  premise: "Rush hour! Send off the sardine trains, and let Puff the pufferfish hold the empty place.",
  outro: "When a place gets nothing, write a 0 there. It keeps the other digits in their places.",
  hint: "Which train did nobody take? That place needs a 0.",
  tag: "drops_the_zero_in_the_quotient",
  rounds: [
    { kind: "rush", fish: 2448, tin: 24 },
    { kind: "rush", fish: 1920, tin: 16 },
    { kind: "rush", fish: 6355, tin: 31 },
    { kind: "rush", fish: 1080, tin: 36 },
    { alt: [
      { kind: "rush", fish: 2898, tin: 14 },
      { kind: "rush", fish: 1152, tin: 48, tag: "zero_where_no_place_is_empty" },
      { kind: "rush", fish: 7000, tin: 35 }
    ] }
  ],
  spares: [
    { kind: "rush", fish: 5304, tin: 26 },
    { kind: "rush", fish: 3500, tin: 25 },
    { kind: "rush", fish: 5512, tin: 52 },
    { kind: "rush", fish: 840, tin: 21 }
  ]
}));
