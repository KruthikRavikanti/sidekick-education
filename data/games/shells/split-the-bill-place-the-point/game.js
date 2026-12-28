// Split the Bill: Place the Point. Skill 6.NS.B.3-2. Multiplying decimals with the standard algorithm.
// The known slip: lining the point up with the factors, so 3.6 x 0.25 becomes 90 or 9.
Sidekick.game(Sidekick.shell({
  shell: "splitbill",
  title: "Split the Bill: Place the Point",
  emoji: "🍜",
  premise: "The register knows the digits but lost the decimal point. The kitchen cooks whatever you say.",
  outro: "Multiply the digits, then count the decimal places in both numbers.",
  hint: "How many digits come after the point in both numbers together?",
  tag: "misplaces_decimal_point",
  rounds: [
    { point: [4.8, 1.5], trap: 72 },
    { point: [3.6, 0.25], trap: 90 },
    { point: [0.6, 0.4], trap: 2.4, what: ["dumpling", "dumplings", "🥟"] },
    { point: [2.5, 0.04], trap: 1, what: ["lobster", "lobsters", "🦞"] },
    { alt: [
      { point: [6.4, 0.5], trap: 32, what: ["cup of tea", "cups of tea", "🍵"] },
      { point: [1.25, 0.8], trap: 10 },
      { point: [0.8, 0.35], trap: 2.8, what: ["dumpling", "dumplings", "🥟"] }
    ] }
  ],
}));
