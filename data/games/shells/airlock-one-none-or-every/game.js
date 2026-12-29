// Airlock: One, None or Every. Skill 8.EE.C.7-1. An equation can have one solution, none, or infinitely many.
// The known slip: 3 = 3 means x = 3. Slide x and the columns stay level for every number, not only 3.
Sidekick.game(Sidekick.shell({
  shell: "airlock",
  title: "Airlock: One, None or Every",
  emoji: "🚪",
  view: "ring",
  premise: "Some doors open for one number. Some open for every number. Some never open. Which is this?",
  outro: "3 = 3 is true for every x. 3 = 5 is never true, so no x works.",
  hint: "Slide x all the way. Do the columns meet once, always or never?",
  tag: "reads_3_equals_3_as_x_3",
  rounds: [
    { fate: "4x = 12", slip: "no", hi: 6, hint: "Slide x until both columns are level." },
    { fate: "2x + 3 = 2x + 5", slip: 3, hi: 6, hint: "Vent 2 x from both sides. What is left?" },
    { fate: "3(x + 1) = 3x + 3", slip: 3, hi: 6, hint: "Unpack the pods. Then vent 3 x from both sides." },
    { fate: "5x + 2 = 3x + 2", slip: "no", hi: 5, hint: "Try every x, also the smallest one.", win: "Only x = 0 works. Zero is a solution too." },
    { alt: [
      { fate: "2(2x + 3) = 4x + 6", slip: 6, hi: 6 },
      { fate: "3x + 1 = 3x + 4", slip: 4, hi: 6 },
      { fate: "4x + 1 = 2x + 7", slip: "no", hi: 6 }
    ] }
  ],
}));
