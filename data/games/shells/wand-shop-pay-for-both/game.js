// Wand Shop: Pay for Both. Skill 5.NBT.B.7-1.
// Adding decimals as coins: a gold coin is 1, a silver coin is 0.1, a copper coin is 0.01, and the child pays the total of two prices coin by coin.
// The known slip: lining the digits up on the right, so 1.4 + 0.75 comes out as 0.89
Sidekick.game(Sidekick.shell({
  shell: "wand",
  title: "Wand Shop: Pay for Both",
  emoji: "🪄",
  premise: "First day at magic school! Pay for two things with gold, silver and copper coins.",
  outro: "Ones with ones, tenths with tenths, hundredths with hundredths.",
  hint: "Line up the points. How many ones? How many tenths? How many hundredths?",
  tag: "lines_up_on_the_right",
  rounds: [
    { buy: [1.2, 0.35], trap: 0.47 },
    { buy: [2.3, 0.15], trap: 0.38 },
    { buy: [1.4, 0.75], trap: 0.89 },
    { buy: [0.6, 1.25], trap: 1.31 },
    { alt: [{ buy: [3.1, 0.25], trap: 0.56 }, { buy: [0.5, 2.14], trap: 2.19 }, { buy: [1.3, 1.08], trap: 1.21 }, { buy: [2.2, 0.44], trap: 0.66 }] }
  ],
}));
