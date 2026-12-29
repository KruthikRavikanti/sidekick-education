// Snail Race: Who Goes Furthest? Skill 4.NF.C.7-1.
// Comparing decimals: every racer rolls as far as its number, so 0.5 (0.50) beats 0.25.
// Thinking the longer decimal is greater is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "snail",
  title: "Snail Race: Who Goes Furthest?",
  emoji: "🏆",
  premise: "Race day! Pull each snail's nose as far as its number. Who gets the prize?",
  outro: "Read both in hundredths. 0.5 is 0.50.",
  hint: "More digits is not more. 0.5 is 0.50. Now which is bigger?",
  tag: "longer_is_bigger",
  rounds: [
    { race: [0.5, 0.25, 0.4, 0.09], trap: 2 },
    { race: [0.19, 0.3, 0.08, 0.27], trap: 4 },
    { race: [0.45, 0.07, 0.6, 0.52], trap: 4 },
    { race: [0.09, 0.71, 0.8, 0.5], ends: true, trap: 2 },
    { alt: [{ race: [0.35, 0.4, 0.04, 0.29], ends: true, trap: 1 }, { race: [0.9, 0.09, 0.89, 0.5], ends: true, trap: 3 }, { race: [0.17, 0.2, 0.02, 0.1], ends: true, trap: 1 }, { race: [0.66, 0.07, 0.7, 0.6], ends: true, trap: 1 }] },
  ],
}));
