// Constellation: Sky Map. Skill 5.G.A.1-2. Find a place from its ordered pair, and write the pair of a place.
// The known slip: counts the lines, starting at 1, instead of the steps.
Sidekick.game(Sidekick.shell({
  shell: "constellation",
  title: "Constellation: Sky Map",
  emoji: "⭐",
  premise: "Some stars fell off the map. Stick them back on and see what picture they make!",
  outro: "Count the steps from 0. Across first, then up.",
  hint: "Start at the corner, 0. Count each step you take across, then up.",
  tag: "counts_lines_not_units",
  rounds: [
    { kind: "plot", sky: "house", miss: [2, 3], slip: "swap" },
    { kind: "name", to: [2, 6], trap: [3, 7] },
    { kind: "plot", sky: "fox", miss: [1, 4], slip: "one", bare: true },
    { kind: "name", to: [7, 0], trap: [0, 7], bare: true, why: "No steps up. Write 7 for across and 0 for up." },
    { alt: [{ kind: "plot", sky: "gem", miss: [1, 3], slip: "one", bare: true }, { kind: "plot", sky: "crown", miss: [6, 5], slip: "one", bare: true }, { kind: "plot", sky: "heart", miss: [2, 0], slip: "one", bare: true }] }
  ],
}));
