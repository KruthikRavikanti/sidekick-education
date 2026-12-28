// Deep Dive: Where Zero Lives. Skill 6.NS.C.5-2. 0 is a chosen place: sea level, freezing water, no money and no debt.
// The known slip: putting 0 at the very bottom because "0 means nothing".
Sidekick.game(Sidekick.shell({
  shell: "deepdive",
  title: "Deep Dive: Where Zero Lives",
  emoji: "🌊",
  premise: "Every scale in the tower lost its 0. Put it back where it belongs, then switch it on.",
  outro: "0 is a starting line that people choose. Sometimes it means none. Often it does not.",
  hint: "Ask: what can go below this? If something can, 0 is not at the bottom.",
  tag: "zero_always_means_nothing",
  rounds: [
    { zero: "sea", trap: -40 },
    { zero: "ice", trap: -60 },
    { zero: "bank", trap: -30 },
    { zero: "jar", trap: 1, why: "1 shell is still a shell. Empty is as low as it goes." },
    { alt: [
      { zero: "launch", trap: -10 },
      { zero: "lift", trap: -3 },
      { zero: "race", trap: -3 }
    ] }
  ]
}));
