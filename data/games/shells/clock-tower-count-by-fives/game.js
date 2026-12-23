// Clock Tower: Count by Fives. Skill 2.MD.C.7-1.
// Reading the minute hand in 5-minute steps, played by setting the town clock by hand.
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
    { read: true, time: "3:10", trap: "3:02", options: ["3:10", "3:02", "2:15", "3:50"], why: "The long hand is on the 2, but that is not 2 minutes. Count by fives: 5, 10.", win: "Ding dong! Short hand at the 3, long hand on the 2: it is 3:10." },
    { time: "7:05", trap: "7:25", why: "The long hand on the 5 means 25 minutes. Five minutes is the long hand on the 1.", win: "Ding dong! 5 minutes is the long hand on the 1." },
    { time: "9:20", trap: "9:10", why: "The long hand on the 2 means 10 minutes. Count by fives to 20: it lands on the 4.", win: "Ding dong! 20 minutes is the long hand on the 4." },
    { time: "4:45", trap: "9:20", why: "The hands are switched. The short hand shows the hour, so it goes near the 4.", win: "Ding dong! 45 minutes is the long hand on the 9." },
    { alt: [{ time: "2:10", trap: "2:50" }, { time: "6:05", trap: "6:25" }, { time: "8:35", trap: "7:40" }, { time: "11:10", trap: "11:50" }] },
  ],
}));
