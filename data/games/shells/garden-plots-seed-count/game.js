// Garden Plots: Seed Count. Skill 3.OA.C.7-2.
// Facts for 3, 4 and 6, played as buying one seed for every hole in a garden bed.
// Stopping one row short when counting by rows (4 rows of 7, "21") is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "garden",
  title: "Garden Plots: Seed Count",
  emoji: "🌻",
  premise: "Every bunny has its own row. Get one seed ready for every hole!",
  outro: "Count by rows. Do not stop one row early.",
  hint: "Count one row. Then count by that number, once for every row.",
  tag: "one_row_short",
  rounds: [
    { seeds: [3, 6], trap: 12 },
    { seeds: [4, 7], trap: 21 },
    { seeds: [6, 4], trap: 20 },
    { seeds: [6, 8], trap: 40 },
    { alt: [{ seeds: [4, 9], trap: 27 }, { seeds: [6, 7], trap: 35 }, { seeds: [3, 8], trap: 16 }, { seeds: [6, 6], trap: 30 }] },
  ],
}));
