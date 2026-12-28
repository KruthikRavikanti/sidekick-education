// Snow Globe: Parts of a Turn. Skill 4.MD.C.7-1. Angles side by side add up to one bigger angle.
// The known slip: not seeing the big angle as parts, so the parts do not reach it.
Sidekick.game(Sidekick.shell({
  shell: "snowglobe",
  title: "Snow Globe: Parts of a Turn",
  emoji: "🚪",
  premise: "There is a little door in the snow globe. Turn it part by part until it stops right at the flag!",
  kind: "sum",
  outro: "Parts side by side add up to the whole angle.",
  hint: "Add the parts. Do they reach the number on the flag?",
  tag: "cannot_split_an_angle",
  rounds: [
    { flag: 75, cards: ["30", "60", "45", "20"], sol: [0, 2], trap: [1, 2] },
    { flag: 115, cards: ["50", "80", "65", "45"], sol: [0, 2], trap: [0, 1] },
    { flag: 130, first: 90, cards: ["50", "40", "60", "30"], sol: [1], trap: [0], hint: "Take the part you have away from the flag number." },
    { flag: 240, cards: ["60", "50", "80", "100"], sol: [0, 2, 3], trap: [0, 1, 3] },
    { alt: [
      { flag: 135, cards: ["85", "60", "50", "45"], sol: [0, 2], trap: [0, 1] },
      { flag: 270, first: 120, cards: ["130", "150", "160", "140"], sol: [1], trap: [2] },
      { flag: 100, cards: ["45", "35", "75", "65"], sol: [1, 3], trap: [0, 3] }
    ] }
  ],
}));
