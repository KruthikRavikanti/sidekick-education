// Claw Machine: Tip It All In. Skill 1.MD.C.4-2. Tip columns into a tray of ten and roll how many.
// The known slip: giving the biggest column for “in all”.
Sidekick.game(Sidekick.shell({
  shell: "clawmachine",
  title: "Claw Machine: Tip It All In",
  emoji: "🍇",
  premise: "Tip the columns into the tray and count. But which ones does the Captain want?",
  outro: "In all means every column together.",
  hint: "In all means every column. One name means one column.",
  tag: "biggest_is_all",
  booth: "violet",
  rounds: [
    { graph: [["🍎", "apples", 5], ["🍇", "grapes", 3], ["🍐", "pears", 4]], tip: [0, 1, 2], trap: [0] },
    { graph: [["🐶", "dogs", 4], ["🐱", "cats", 6], ["🐰", "bunnies", 2]], tip: [2], trap: [1] },
    { graph: [["⚽", "balls", 6], ["🪁", "kites", 5], ["🪀", "yoyos", 4]], tip: [0, 1, 2], trap: [0] },
    { graph: [["🚗", "cars", 7], ["🚀", "rockets", 2], ["⛵", "boats", 6]], tip: [0, 2], trap: [0, 1, 2] },
    { alt: [
      { graph: [["🐦", "birds", 6], ["🐞", "bugs", 4], ["🐝", "bees", 3]], tip: [0, 1, 2], trap: [0] },
      { graph: [["🍪", "cookies", 5], ["🧀", "cheese", 7], ["🥕", "carrots", 2]], tip: [0, 1, 2], trap: [1] },
      { graph: [["🐸", "frogs", 4], ["🐢", "turtles", 5], ["🐟", "fish", 7]], tip: [0, 1, 2], trap: [2] },
    ] },
  ],
}));
