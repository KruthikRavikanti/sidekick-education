// Cuckoo Village: The Minute Train. Skill 3.MD.A.1-1. Tell and write time to the nearest minute.
// The known slip: the number at the long hand read as minutes (4:07 for 4:37), or the two hands mixed up (7:22).
Sidekick.game(Sidekick.shell({
  shell: "cuckoo",
  title: "Cuckoo Village: The Minute Train",
  emoji: "🚂",
  place: "station",
  premise: "The board at the little station is stuck. Write the exact time so the goat gets his train!",
  outro: "Each number on the clock is 5 minutes. Each small mark is 1 more.",
  hint: "Count by fives to the long hand. Then count the small marks.",
  tag: "minute_hand_as_number",
  rounds: [
    { tell: "3:20", trap: "3:04" },
    { tell: "4:37", trap: "4:07" },
    { set: "6:08", start: "6:00", step: 1, as: "digital", trap: "6:40", hint: "8 minutes: one number is 5, then 3 small marks." },
    { tell: "10:13", trap: "10:05", hint: "Number 2 is 10 minutes. Then 3 marks more." },
    { alt: [{ tell: "1:52", trap: "2:52" }, { tell: "11:58", trap: "12:58" }, { tell: "7:04", trap: "7:20" }] },
  ],
}));
