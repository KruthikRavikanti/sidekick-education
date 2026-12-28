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
    { point: [4.8, 1.5], trap: 72, ask: "Dave usually eats 4.8 bowls. Tonight he eats 1.5 times that. How many?" },
    { point: [3.6, 0.25], trap: 90, ask: "The big pot holds 3.6 bowls. Your table gets 0.25 of it. How many bowls?" },
    { point: [0.6, 0.4], trap: 2.4, what: ["dumpling", "dumplings", "🥟"], ask: "0.6 of a dumpling is left. Dave takes 0.4 of that. How much is it?" },
    { point: [2.5, 0.04], trap: 1, what: ["lobster", "lobsters", "🦞"], ask: "Dave ordered 2.5 lobsters. The cat gets 0.04 of them. How much is that?" },
    { alt: [
      { point: [6.4, 0.5], trap: 32, what: ["cup of tea", "cups of tea", "🍵"], ask: "A full pot is 6.4 cups of tea. This one is 0.5 full. How many cups?" },
      { point: [1.25, 0.8], trap: 10, ask: "Dave had 1.25 bowls and spilled some. 0.8 of it is left. How much?" },
      { point: [0.8, 0.35], trap: 2.8, what: ["dumpling", "dumplings", "🥟"], ask: "0.8 of a dumpling is left. The cat eats 0.35 of that. How much is it?" }
    ] }
  ],
}));
