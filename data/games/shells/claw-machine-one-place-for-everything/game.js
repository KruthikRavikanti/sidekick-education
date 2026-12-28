// Claw Machine: One Place for Everything. Skill 1.MD.C.4-1. Sort every prize into one of three columns.
// The known slip: leaving one out, or putting one in a group where it does not belong.
Sidekick.game(Sidekick.shell({
  shell: "clawmachine",
  title: "Claw Machine: One Place for Everything",
  emoji: "🐶",
  premise: "What a mess in the pit! Find the right column for every prize.",
  outro: "Every prize goes in one group. Nothing is left out.",
  hint: "Ask what it is. Then find its column.",
  tag: "left_out_or_twice",
  booth: "teal",
  rounds: [
    { groups: ["pets", "toys", "foods"], icons: ["🐾", "🪀", "🍽️"], items: [["🐶", 0], ["⚽", 1], ["🍎", 2], ["🐱", 0], ["🧸", 1], ["🍞", 2]], trap: [4, 0] },
    { groups: ["red", "blue", "green"], icons: ["🔴", "🔵", "🟢"], items: [["🍎", 0], ["🐸", 2], ["🫐", 1], ["🍓", 0], ["🥦", 2], ["🐟", 1], ["🐢", 2]], trap: [4, -1] },
    { groups: ["land", "water", "sky"], icons: ["⛰️", "🌊", "☁️"], items: [["🚗", 0], ["✈️", 2], ["⛵", 1], ["🚁", 2], ["🚲", 0], ["🚤", 1], ["🚂", 0], ["🎈", 2]], trap: [7, 0] },
    { groups: ["wear", "eat", "play"], icons: ["👕", "🍽️", "🎲"], items: [["👟", 0], ["🧢", 0], ["🍪", 1], ["🪁", 2], ["🧦", 0], ["⚽", 2], ["🥕", 1], ["🧣", 0]], trap: [7, -1] },
    { alt: [
      { groups: ["pets", "toys", "foods"], icons: ["🐾", "🪀", "🍽️"], items: [["🐰", 0], ["🪀", 1], ["🥕", 2], ["🚀", 1], ["🍌", 2], ["🐱", 0], ["🧸", 1], ["🧀", 2]], trap: [6, 0] },
      { groups: ["red", "blue", "green"], icons: ["🔴", "🔵", "🟢"], items: [["🐸", 2], ["🍓", 0], ["🥦", 2], ["🫐", 1], ["🐢", 2], ["🍎", 0], ["🐞", 0], ["🥒", 2]], trap: [3, -1] },
      { groups: ["land", "water", "sky"], icons: ["⛰️", "🌊", "☁️"], items: [["🐶", 0], ["🐟", 1], ["🐦", 2], ["🐙", 1], ["🦋", 2], ["🐱", 0], ["🐬", 1], ["🐰", 0]], trap: [4, -1] },
    ] },
  ],
}));
