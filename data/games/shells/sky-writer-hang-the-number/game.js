// Sky Writer: Hang the Number. Skill K.CC.A.3-1. Hang number flags in the right order, right way up.
// The known slip: reading 21 for 12, or 6 for 9.
Sidekick.game(Sidekick.shell({
  shell: "skywriter",
  title: "Sky Writer: Hang the Number",
  emoji: "🚩",
  premise: "The plane pulls a rope of flags. Hang the number the rabbit calls!",
  outro: "Order matters: 12 is not 21. And 6 turns into 9!",
  hint: "Say the number. Which flag comes first?",
  tag: "looks_alike",
  rounds: [
    { n: 12, flags: [2, 1, 5], trap: "21" },
    { n: 9, flags: [8, 6, 5], trap: "6" },
    { n: 20, flags: [1, 0, 2], trap: "12" },
    { n: 16, flags: [4, 9, 1], trap: "19" },
    { alt: [
      { n: 19, flags: [6, 7, 1], trap: "16" },
      { n: 13, flags: [3, 8, 1], trap: "31" },
      { n: 15, flags: [5, 2, 1], trap: "51" },
    ] },
  ],
}));
