// Cuckoo Village: My Day, My Week. Skill GA-K-PAR.6.2-1. Morning, noon, night. Yesterday, today, tomorrow. First, next, last.
// The known slip: mixing up yesterday and tomorrow.
Sidekick.game(Sidekick.shell({
  shell: "cuckoo",
  title: "Cuckoo Village: Day by Day",
  emoji: "🌞",
  place: "sky",
  premise: "Bear's day is all mixed up! Hang every picture where it belongs. Then start the day.",
  outro: "Yesterday is over. Today is now. Tomorrow comes after one sleep.",
  hint: "The day starts in the morning and ends at night.",
  tag: "mixes_yesterday_tomorrow",
  rounds: [
    { day: ["🥞", "🥪", "🛏"], trap: ["🛏", "🥪", "🥞"] },
    { today: "Monday", hint: "Sleep one night. What day is it then? That is tomorrow." },
    { row: ["🥚", "🐣", "🐥"], trap: ["🐣", "🥚", "🐥"], hint: "What was there before the chick?" },
    { today: "Saturday", from: 1, hint: "After Saturday the week starts again with Sunday." },
    { alt: [{ today: "Sunday", from: 3 }, { today: "Thursday", from: 1 }, { today: "Wednesday", from: 3 }] },
  ],
}));
