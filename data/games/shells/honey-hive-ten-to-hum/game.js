// Honey Hive: Ten to Hum. Skill 1.NBT.C.5-2. 10 less than a two-digit number.
// The known slip: 62 becomes 61, the ones digit changes.
Sidekick.game(Sidekick.shell({
  shell: "honeyhive",
  title: "Honey Hive: Ten to Hum",
  emoji: "🐻",
  sky: "autumn",
  premise: "Mumble the bear cannot sleep. He needs exactly 10 bees to hum for him!",
  outro: "10 less is one whole ten less. The ones do not move.",
  hint: "10 bees are one whole comb with a blanket.",
  tag: "takes_one_from_the_ones",
  rounds: [
    { kind: "hum", n: 62, ask: "62 bees are home. 10 go down to hum. How many stay?" },
    { kind: "hum", n: 35, ask: "Mumble yawns, but no sleep. 35 bees are home. 10 go down!" },
    { kind: "hum", n: 70, ask: "Now a mouse woke him up! 70 bees are home. 10 go down." },
    { kind: "hum", n: 14, ask: "It is a small hive tonight: 14 bees. 10 go down to hum." },
    { alt: [
      { kind: "hum", n: 91, ask: "91 bees are home. 10 go down to hum. How many stay?" },
      { kind: "hum", n: 48, ask: "48 bees are home. 10 go down to hum. How many stay?" },
      { kind: "hum", n: 20, ask: "20 bees are home. 10 go down to hum. How many stay?" }
    ] }
  ],
}));
