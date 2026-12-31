// Hippo Sleepover: It Echoes! Skill 4.NBT.A.1-2. Compare places by dividing: 700 ÷ 70 = 10, because 700 is one place more.
// The mistake: every zero is crossed out and only 7 ÷ 7 = 1 is left.
Sidekick.game(Sidekick.shell({
  shell: "hipposleepover", river: "dawn",
  title: "Hippo Sleepover: It Echoes!",
  emoji: "😴",
  premise: "Mo yawns. Let in just enough little hippos to weigh as much as he does!",
  outro: "700 ÷ 70 is 10. One place apart is 10 times.",
  hint: "How much do they weigh together? Count on until it is as much as the big number.",
  tag: "crosses_out_every_zero",
  rounds: [
    { kind: "fill", big: 700, kid: 70 },
    { kind: "boats", big: 6000, kid: 600 },
    { kind: "fill", big: 5000, kid: 50, hint: "One raft is ten hippos: 500. How many rafts?" },
    { kind: "fill", big: 30000, kid: 3000 },
    { alt: [
      { kind: "fill", big: 8000, kid: 80 },
      { kind: "fill", big: 400, kid: 4 },
      { kind: "fill", big: 60000, kid: 600 }
    ] }
  ],
  spares: [
    { kind: "fill", big: 90, kid: 9 },
    { kind: "fill", big: 4000, kid: 400 },
    { kind: "fill", big: 200, kid: 20 },
    { kind: "boats", big: 800, kid: 80 },
    { kind: "boats", big: 50000, kid: 5000 },
    { kind: "fill", big: 900, kid: 9 },
    { kind: "fill", big: 2000, kid: 20 }
  ]
}));
