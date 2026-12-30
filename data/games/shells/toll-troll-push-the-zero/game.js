// Toll Troll: Push the Zero. Skill 4.NF.C.7-2. A zero can change everything (0.4 and 0.04) or nothing (0.7 and 0.70). Both are parts of the same gold coin.
// The known slip: zeros never matter, so 0.4 and 0.04 are the same.
Sidekick.game(Sidekick.shell({
  shell: "tolltroll",
  title: "Toll Troll: Push the Zero",
  emoji: "👑",
  premise: "Zero is a round stone who loves to push. Find the place where the price fits the purse.",
  outro: "0.4 is 4 silver. 0.04 is 4 copper. Of the same gold coin, 0.4 is much more.",
  hint: "Which coins are in the purse? Which kind is missing? The 0 sits there.",
  tag: "zeros_never_matter",
  rounds: [
    { kind: "zero", digits: "4", want: "04", trap: "40", who: "🐸" },
    { kind: "zero", digits: "7", want: "70", trap: "07", who: "🦆", ask: "0.7 fits Duck's purse. Where can the 0 change nothing?", win: "0.70 is still 7 silver. At the end, the 0 changes nothing." },
    { kind: "zero", digits: "35", want: "305", trap: "350", who: "🐐" },
    { kind: "zero", digits: "26", want: "026", trap: "260", who: "🐑" },
    { alt: [
      { kind: "zero", digits: "84", want: "408", trap: "480", loose: true, who: "🐷" },
      { kind: "zero", digits: "95", want: "059", trap: "590", loose: true, who: "🐷" },
      { kind: "zero", digits: "36", want: "603", trap: "630", loose: true, who: "🐷" }
    ] }
  ],
  spares: [
    { kind: "zero", digits: "9", want: "09", trap: "90", who: "🐢" },
    { kind: "zero", digits: "6", want: "06", trap: "60", who: "🐰" },
    { kind: "zero", digits: "28", want: "208", trap: "280", who: "🐻" },
    { kind: "zero", digits: "57", want: "057", trap: "570", who: "🐭" }
  ]
}));
