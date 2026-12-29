// Clock Tower: Count by Fives. Skill 2.MD.C.7-1.
// Reading the minute hand in 5-minute steps: the child turns the big iron hands of the town clock, and the town does what the clock says.
// Treating the number the long hand points to as the minutes is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "clocktower",
  title: "Clock Tower: Count by Fives",
  emoji: "🕰️",
  premise: "The town clock has stopped and the shops are asleep. Set the clock right to wake them up.",
  outro: "Each number on the clock is 5 more minutes: 5, 10, 15, 20...",
  hint: "Count by fives around the clock to find where the long hand goes.",
  tag: "reads_number_as_minutes",
  rounds: [
    { time: "3:10", start: "3:00", trap: "3:50", why: "The long hand on the 10 means 50 minutes. Count by fives: 5, 10.", win: "Ding dong! 10 minutes is the long hand on the 2." },
    { time: "7:05", trap: "7:25", why: "The long hand on the 5 means 25 minutes. Five minutes is the long hand on the 1.", win: "Ding dong! 5 minutes is the long hand on the 1." },
    { read: true, time: "9:20", trap: "9:04", hint: "The long hand is on the 4. Count by fives: 5, 10, 15, 20.", why: "The long hand is on the 4, but that is not 4 minutes. Count by fives!", win: "Ding dong! Long hand on the 4: 5, 10, 15, 20. It is 9:20." },
    { time: "4:45", trap: "9:20", why: "The hands are switched. The short hand shows the hour, so it goes near the 4.", win: "Ding dong! 45 minutes is the long hand on the 9." },
    { alt: [{ time: "2:10", trap: "2:50" }, { time: "6:05", trap: "6:25" }, { time: "8:35", trap: "7:40" }, { time: "11:10", trap: "11:50" }] },
  ],
}));
