// Sardine Station: The Night Train. Skill 5.NBT.B.6-2. 672 ÷ 16 in chunks: 16 × 40 = 640, 32 still wait, 16 × 2 = 32, so 40 + 2.
// The slip: the second chunk goes the other way, 40 − 2 = 38, or 50 + 1 when 50 tins were too many already.
Sidekick.game(Sidekick.shell({
  shell: "sardinestation", night: true,
  title: "Sardine Station: The Night Train",
  emoji: "😴",
  premise: "Bedtime for sardines! Make the night train just long enough, so every sardine gets one bed.",
  outro: "Does somebody still wait? Add the next chunk. Are beds empty? Take it away.",
  hint: "How many tins is the rest? Does the train need them, or has it too many?",
  tag: "next_chunk_the_other_way",
  rounds: [
    { kind: "sleep", fish: 672, tin: 16, first: 40 },
    { kind: "sleep", fish: 784, tin: 16, first: 50 },
    { kind: "sleep", fish: 875, tin: 25 },
    { kind: "sleep", fish: 874, tin: 23, first: 40 },
    { alt: [
      { kind: "sleep", fish: 1034, tin: 22 },
      { kind: "sleep", fish: 806, tin: 26 },
      { kind: "sleep", fish: 1092, tin: 21 }
    ] }
  ],
  spares: [
    { kind: "sleep", fish: 559, tin: 13, first: 40 },
    { kind: "sleep", fish: 1044, tin: 29, first: 30 },
    { kind: "sleep", fish: 912, tin: 19, first: 50 },
    { kind: "sleep", fish: 663, tin: 17, first: 40 },
    { kind: "sleep", fish: 644, tin: 14 },
    { kind: "sleep", fish: 648, tin: 24 }
  ]
}));
