// Cuckoo Village: Half Past. Skill 1.MD.B.3-2. Read and make half past the hour.
// The known slip: reading 7:30 as 8:30, because the short hand is close to 8.
Sidekick.game(Sidekick.shell({
  shell: "cuckoo",
  title: "Cuckoo Village: Half Past",
  emoji: "🌇",
  place: "sunset",
  premise: "Kiki also calls once when the long hand is half way round. Help her find half past!",
  outro: "At half past, the short hand is half way to the next number.",
  hint: "Which number did the short hand pass already?",
  tag: "half_past_next_hour",
  rounds: [
    { set: "2:30", start: "2:00", step: 30, trap: "3:00" },
    { read: "7:30", trap: "8:30" },
    { set: "10:30", start: "9:00", step: 30, trap: "9:30" },
    { read: "12:30", trap: "1:30", hint: "The short hand left 12. It is not at 1 yet." },
    { alt: [{ read: "2:30", trap: "3:30" }, { read: "11:30", trap: "12:30" }, { read: "5:30", trap: "6:30" }] },
  ],
}));
