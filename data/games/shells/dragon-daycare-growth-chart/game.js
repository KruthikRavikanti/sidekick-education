// Dragon Daycare: Growth Chart. Skill 2.MD.D.9-2.
// Showing measurements on a line plot: hatchlings roll out along a ruler and the child carries each one to its length on the chart, where it curls up under a blanket with an X.
// The known slip: putting an X at each hatchling's place in line (1st, 2nd, 3rd) and not above its length
Sidekick.game(Sidekick.shell({
  shell: "dragon",
  title: "Dragon Daycare: Growth Chart",
  emoji: "🐲",
  premise: "Baby dragons hatch and lie down along the ruler. Carry each one to its length on the growth chart!",
  outro: "A line plot shows how many are each length.",
  hint: "See where the tail ends. Find that number on the chart. Carry the baby there.",
  tag: "plots_the_order_not_the_length",
  rounds: [
    { plot: [3, 4, 4, 5, 4], trap: [1, 2, 3, 4, 5] },
    { plot: [2, 2, 3, 5, 5, 5], trap: [1, 2, 3, 4, 5, 6] },
    { plot: [4, 6, 6, 6, 7, 7], trap: [1, 2, 3, 4, 5, 6] },
    { plot: [3, 5, 3, 8, 5, 3, 6], trap: [1, 2, 3, 4, 5, 6, 7] },
    { alt: [{ plot: [2, 4, 4, 7, 2, 4, 5], trap: [1, 2, 3, 4, 5, 6, 7] }, { plot: [6, 3, 6, 8, 3, 6], trap: [1, 2, 3, 4, 5, 6] }, { plot: [5, 5, 7, 2, 7, 5, 4], trap: [1, 2, 3, 4, 5, 6, 7] }] },
  ],
}));
