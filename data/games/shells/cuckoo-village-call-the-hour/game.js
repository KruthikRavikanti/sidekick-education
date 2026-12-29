// Cuckoo Village: Call the Hour. Skill 1.MD.B.3-1. Read the hour: the short hand tells it.
// The known slip: reading the long hand on 12 as the hour ("12:00" for 4 o'clock).
Sidekick.game(Sidekick.shell({
  shell: "cuckoo",
  title: "Cuckoo Village: Call the Hour",
  emoji: "🕰",
  place: "village",
  premise: "Kiki the cuckoo cannot see her own clock. Read it for her and pull the chain!",
  outro: "The short hand tells the hour.",
  hint: "Look at the short red hand. Which number is it on?",
  tag: "long_hand_as_hour",
  rounds: [
    { call: 4, trap: 12 },
    { set: "3:00", start: "12:00", trap: "12:15" },
    { call: 9, trap: 12 },
    { set: "1:00", start: "11:00", trap: "11:05", step: 5, hint: "Two whole turns of the long hand: 12 o'clock, then 1 o'clock." },
    { alt: [{ call: 7, trap: 12 }, { call: 6, trap: 12 }, { call: 11, trap: 12 }] },
  ],
}));
