// Agent ID Lab: Tiny Print. Skill 5.NBT.A.3-1. The last word tells how small the pieces are.
// The known slip: reading 0.305 as three hundred five.
Sidekick.game(Sidekick.shell({
  shell: "agentcards",
  title: "Agent ID Lab: Tiny Print",
  emoji: "🔬",
  premise: "These agents are smaller than one. Read the tiny print!",
  outro: "The last word names the smallest place. 0.305 is three hundred five thousandths.",
  hint: "Count the places after the point. That tells you the last word.",
  tag: "reads_decimal_as_whole",
  glass: "#c9f3ff",
  crew: 0,
  rounds: [
    { kind: "tape", talk: "0.305", chips: ["thousandths", "three hundred five", "hundredths"], want: ["three hundred five", "thousandths"], trap: ["three hundred five"] },
    { kind: "plug", make: "0.062", tiles: [6, 0, 2, 0], trap: [0, null, 6, 2], from: "words" },
    { kind: "pull", split: "4.062", trap: [0, 1, 1] },
    { kind: "tape", talk: "2.04", chips: ["hundredths", "four", "two", "and", "tenths", "forty"], want: ["two", "and", "four", "hundredths"], trap: ["two", "and", "four"] },
    { alt: [
      { kind: "tape", talk: "0.418", chips: ["hundredths", "four hundred eighteen", "tenths", "thousandths", "four"], want: ["four hundred eighteen", "thousandths"], trap: ["four hundred eighteen"] },
      { kind: "tape", talk: "3.07", chips: ["tenths", "three", "seven", "and", "seventy", "hundredths"], want: ["three", "and", "seven", "hundredths"], trap: ["three", "and", "seven"] },
      { kind: "tape", talk: "0.096", chips: ["ninety-six", "hundredths", "thousandths", "tenths", "six"], want: ["ninety-six", "thousandths"], trap: ["ninety-six"] },
    ] },
  ],
}));
