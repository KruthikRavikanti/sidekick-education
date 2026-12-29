// Slime Lab: Drop by Drop. Skill 5.NBT.B.7-3. Dividing decimals by counting tenths (or hundredths) as drops.
// The known slip: losing the point in the divisor, so 0.8 liters becomes 8 liters and 7.2 ÷ 0.8 becomes 0.9.
Sidekick.game(Sidekick.shell({
  shell: "slimelab",
  room: "drops",
  title: "Slime Lab: Drop by Drop",
  emoji: "💧",
  premise: "Slime comes in tiny drops. Size a pouch, then fill pouches until the tubes are empty!",
  outro: "Count both numbers in drops, and decimals divide like whole numbers.",
  hint: "How many drops make one pouch? Look at what one drop is worth.",
  tag: "ignores_decimal_in_divisor",
  rounds: [
    { drops: 2.4, pouch: 0.6, trap: 6 },
    { drops: 7.2, pouch: 0.8, trap: 8 },
    { drops: 4.8, among: 4, trap: 0.4 },
    { drops: 1.2, pouch: 0.15, unit: 0.01, trap: 1.5, say: "These drops are smaller: only 0.01 liter each." },
    { alt: [
      { drops: 5.6, pouch: 0.7, trap: 7 },
      { drops: 3.6, pouch: 0.4, trap: 4 },
      { drops: 0.9, pouch: 0.15, unit: 0.01, trap: 1.5 }
    ] }
  ],
}));
