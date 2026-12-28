// Dragon Daycare: Growth Chart. Skill 2.MD.D.9-2.
// Showing measurements on a line plot: hatchlings wear tags with their lengths and the child taps a number on the chart to put an X above it, one X for each hatchling.
// The known slip: putting an X at each hatchling's place in line (1st, 2nd, 3rd) and not above its length
Sidekick.game(Sidekick.shell({
  shell: "dragon",
  title: "Dragon Daycare: Growth Chart",
  emoji: "🦖",
  premise: "Every hatchling wears its length on a tag. Put each one on the growth chart!",
  outro: "A line plot shows how many are each length.",
  hint: "Read a tag. Find that number on the chart. Put one X above it.",
  tag: "plots_the_order_not_the_length",
  rounds: [
    { plot: [3, 4, 4, 5, 4], trap: [1, 2, 3, 4, 5] },
    { plot: [2, 2, 3, 5, 5, 5], trap: [1, 2, 3, 4, 5, 6] },
    { plot: [4, 6, 6, 6, 7, 7], trap: [1, 2, 3, 4, 5, 6] },
    { plot: [3, 5, 3, 8, 5, 3, 6], trap: [1, 2, 3, 4, 5, 6, 7] },
    { alt: [{ plot: [2, 4, 4, 7, 2, 4, 5], trap: [1, 2, 3, 4, 5, 6, 7] }, { plot: [6, 3, 6, 8, 3, 6], trap: [1, 2, 3, 4, 5, 6] }, { plot: [5, 5, 7, 2, 7, 5, 4], trap: [1, 2, 3, 4, 5, 6, 7] }] },
  ],
}));
