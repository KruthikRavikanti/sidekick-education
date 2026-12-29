// Deep Dive: Above and Below 0. Skill 6.NS.C.5-1. A number below 0 is as real as one above it: sea level, money, temperature.
// The known slip: writing 20 for 20 feet below sea level.
Sidekick.game(Sidekick.shell({
  shell: "deepdive",
  title: "Deep Dive: Above and Below 0",
  emoji: "🌊",
  premise: "A glass tower goes on under the sea. Write each order and the pod really goes there.",
  outro: "0 is a line. Below it, numbers get a minus sign: depth, debt and frost.",
  hint: "First find the side of 0. Below 0 needs a minus. Then set how far.",
  tag: "no_minus_below_zero",
  rounds: [
    { dive: -20, as: "sea", step: 5, who: "🤿", trap: 20, ask: "A diver waits 20 feet below sea level. Write that number." },
    { dive: -15, as: "money", step: 5, who: "🧾", trap: 15, ask: "The gift shop owes 15 dollars. Write its balance." },
    { dive: 30, as: "sea", step: 5, who: "🪣", trap: -30, ask: "The window cleaner is 30 feet above sea level. Write it.", why: "Above sea level is more than 0, so no minus sign." },
    { dive: -8, as: "temp", step: 2, who: "🧊", trap: 8, ask: "The ice lab is 8 degrees below zero. Write the temperature." },
    { alt: [
      { dive: -35, as: "sea", step: 5, who: "🐙", trap: 35, ask: "The octopus tank is 35 feet below sea level. Write it." },
      { dive: -40, as: "money", step: 10, who: "🧾", trap: 40, ask: "The café owes 40 dollars. Write its balance." },
      { dive: -12, as: "temp", step: 2, who: "❄", trap: 12, ask: "The deck is 12 degrees below zero. Write the temperature." }
    ] }
  ]
}));
