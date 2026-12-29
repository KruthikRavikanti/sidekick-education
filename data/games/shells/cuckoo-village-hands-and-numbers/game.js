// Cuckoo Village: Hands and Numbers. Skill 1.MD.B.3-3. The same time with hands and with numbers.
// The known slip: the long hand on 6 is read as 6 minutes (3:06 for half past 3).
Sidekick.game(Sidekick.shell({
  shell: "cuckoo",
  title: "Cuckoo Village: Hands and Numbers",
  emoji: "⛄",
  place: "snow",
  premise: "Snow blew all the number signs off the clock houses. Hang each one back on the right clock!",
  outro: "The long hand on 6 is 30 minutes, not 6.",
  hint: "Long hand on 12 is 00. Long hand on 6 is 30.",
  tag: "six_minutes",
  rounds: [
    { match: ["10:00", "3:00"], signs: ["12:10", "3:00", "10:00"], trap: ["12:10", "3:00"] },
    { match: ["3:30", "6:15"], signs: ["3:06", "6:15", "3:30"], trap: ["3:06", "6:15"] },
    { set: "8:30", start: "7:00", step: 30, as: "digital", trap: "8:00", hint: "30 is half way round. The long hand goes to 6." },
    { match: ["6:30", "12:30", "6:00"], signs: ["6:00", "6:06", "12:30", "6:30"], trap: ["6:06", "12:30", "6:00"] },
    { alt: [
      { match: ["9:30", "5:00", "9:00"], signs: ["9:06", "9:00", "5:00", "9:30"], trap: ["9:06", "5:00", "9:00"] },
      { match: ["4:00", "1:30", "12:00"], signs: ["1:06", "12:00", "1:30", "4:00"], trap: ["4:00", "1:06", "12:00"] },
      { match: ["11:00", "7:00", "7:30"], signs: ["7:30", "11:00", "7:06", "7:00"], trap: ["11:00", "7:00", "7:06"] },
    ] },
  ],
}));
