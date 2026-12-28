// Marching Band: One for Every Mouse. Skill 2.OA.C.4-1.
// The known slip: counts rows only.
Sidekick.game(Sidekick.shell({
  shell: "marchingband",
  title: "Marching Band: One for Every Mouse",
  emoji: "🎺",
  time: "day",
  premise: "Main Street is asleep. Give every mouse something to play, then wake the whole street up!",
  outro: "Rows that are equal add up fast: 4 and 4 and 4 is 12.",
  hint: "Count the mice in every row. Not only the rows.",
  tag: "counts_rows_only",
  rounds: [
    { horns: [3, 4], trap: 3 },
    { horns: [5, 2], trap: 5 },
    { horns: [4, 4], trap: 8, why: "4 and 4 is only two rows. There are 4 rows." },
    { horns: [2, 5], trap: 2 },
    { alt: [{ horns: [4, 5], trap: 4 }, { horns: [5, 5], trap: 10, why: "5 and 5 is only two rows. Count all 5 rows." }, { horns: [5, 3], trap: 5 }] },
  ],
}));
