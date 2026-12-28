// Acorn Catapult: Bounce at Ten. Skill 2.OA.B.2-2. Subtract within 20: rest at ten, or think of the adding fact.
// The known slip: counting back one at a time and coming out one off (16 - 9 = 8).
Sidekick.game(Sidekick.shell({
  shell: "acorncatapult",
  season: "snow",
  title: "Acorn Catapult: Bounce at Ten",
  emoji: "🍄",
  premise: "Zip has to go back a long way. There is a bouncy mushroom at ten. Boing! Where does she land?",
  outro: "Rest at ten, and a long way back is two easy jumps.",
  hint: "First jump to 10. Then use the steps that are left.",
  tag: "counts_back_one_by_one",
  rounds: [
    { back: [14, 6], trap: [4, 9] },
    { back: [16, 9], trap: [6, 8] },
    { up: [12, 9], trap: 4 },
    { back: [15, 8], trap: [5, 8] },
    { alt: [
      { back: [17, 9], trap: [7, 9] },
      { back: [13, 7], trap: [3, 7] },
      { back: [12, 5], trap: [2, 8] }
    ] }
  ],
}));
