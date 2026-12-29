// Power Bank: The Converter. Skill 7.EE.B.3-1. Find what 10% or 1/2 is worth on the strip, then multiply or cut.
// The known slip: adding 0.10 or 1 instead of 10% of 12.
Sidekick.game(Sidekick.shell({
  shell: "powerbank",
  title: "Power Bank: The Converter",
  emoji: "🔌",
  premise: "Percents, fractions, decimals: every plug is different. Convert first, then finish the job.",
  outro: "Change every number to one form first. Then do the steps.",
  hint: "Percent of what? Find that many equal parts of the strip.",
  tag: "converts_without_the_whole",
  rounds: [
    { base: 12, unit: 12, end: " an hour", of: [1, 10], as: "10%", times: 5, each: "hours", sign: "$", step: 0.1, big: 1, trap: 0.1, ask: "You earn $12 an hour. You get a 10% raise. What do 5 hours pay?", win: "10% of $12 is $1.20. Then 5 × $13.20 = $66." },
    { base: 27, unit: 1, end: " inch", of: [1, 2], as: "1/2", cut: 4, step: 0.01, big: 0.1, trap: 0.2, ask: "A 27{1/2}-inch cable is cut into 4 equal pieces. How long is each?", win: "27.5 ÷ 4 = 6.875 inches.", why: "1/2 is not 0.2. Half of one inch is 0.5." },
    { base: 40, unit: 40, of: [1, 4], as: "25%", times: 3, off: true, each: "speakers", sign: "$", step: 1, big: 5, trap: 25, ask: "A $40 speaker is 25% off. What do 3 speakers cost?", win: "25% of $40 is $10. Then 3 × $30 = $90.", why: "25% off is not $25 off. It is one fourth of the $40." },
    { base: 6, unit: 1, end: " foot", of: [3, 4], as: "3/4", cut: 3, step: 0.01, big: 0.1, trap: 0.34, ask: "6{3/4} feet of light strip, cut into 3 equal pieces. How long is each?", win: "6.75 ÷ 3 = 2.25 feet.", why: "3/4 is not 0.34. Three of four equal parts is 0.75." },
    { alt: [
      { base: 15, unit: 15, end: " an hour", of: [2, 10], as: "20%", times: 4, each: "hours", sign: "$", step: 0.1, big: 1, trap: 0.2, ask: "You earn $15 an hour. You get a 20% raise. What do 4 hours pay?" },
      { base: 13, unit: 1, end: " inch", of: [1, 4], as: "1/4", cut: 5, step: 0.01, big: 0.1, trap: 0.14, ask: "A 13{1/4}-inch strap is cut into 5 equal pieces. How long is each?" },
      { base: 60, unit: 60, of: [3, 10], as: "30%", times: 2, off: true, each: "chargers", sign: "$", step: 1, big: 5, trap: 30, ask: "A $60 charger is 30% off. What do 2 chargers cost?" },
    ] },
  ],
}));
