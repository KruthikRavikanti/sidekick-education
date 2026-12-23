// Bakery Oven: How Long? Skill 3.MD.A.1-2.
// Elapsed time in minutes, played by setting an oven timer from an in time and an out time.
// Subtracting the two times like plain numbers (3:30 take away 2:50 is "80") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "oven",
  title: "Bakery Oven: How Long?",
  emoji: "🥖",
  premise: "Customers are coming to pick up their orders. Set the oven timer so each bake is golden right when they arrive.",
  outro: "To find how long, count from the start time to the end time.",
  hint: "Count up to the next hour first, then count the rest.",
  tag: "subtracts_like_plain_numbers",
  rounds: [
    { in: "3:10", out: "3:40", trap: 40, why: "Count the jumps of five from 3:10 to 3:40, not the marks. That is 30 minutes." },
    { in: "2:50", out: "3:30" },
    { in: "9:40", out: "10:25" },
    { in: "4:30", out: "5:45", why: "Clock times do not subtract like plain numbers. 30 minutes gets you to 5:00, then 45 more." },
    { alt: [{ in: "1:50", out: "2:20" }, { in: "6:35", out: "7:30" }, { in: "7:15", out: "8:25" }, { in: "10:40", out: "11:15" }] },
  ],
}));
