// Cold Front: Roll the Snowball. Skill 6.NS.C.7-1. An inequality says which number sits higher on the line.
// The known slip: thinking that -7 > -3 because 7 > 3.
Sidekick.game(Sidekick.shell({
  shell: "coldfront",
  title: "Cold Front: Roll the Snowball",
  emoji: "❄",
  premise: "Two cities, two thermometers, one snowball. It always rolls down from the higher number.",
  outro: "Greater means higher on the line, even when both numbers are below 0.",
  hint: "Find both numbers on the thermometers first. The sign opens toward the higher one.",
  tag: "compares_sizes_not_positions",
  rounds: [
    { pair: [-7, -3], trap: ">" },
    { pair: [-2, -9], trap: "<" },
    { pair: [0, -5], trap: "<" },
    { pair: [-8, 2], trap: ">" },
    { alt: [
      { pair: [-6, -1], trap: ">" },
      { pair: [-4, -10], trap: "<" },
      { pair: [-9, 0], trap: ">" }
    ] }
  ]
}));
