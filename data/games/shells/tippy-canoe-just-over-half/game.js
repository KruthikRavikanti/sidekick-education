// Tippy Canoe: Just Over Half. Skill 4.NF.A.2-2. Compare with 1/2 by finding half of the bottom number.
// The known slip: half is always 5, whatever the bottom number is.
Sidekick.game(Sidekick.shell({
  shell: "tippycanoe",
  title: "Tippy Canoe: Just Over Half",
  emoji: "🛶",
  premise: "These otters love a splash! A canoe tips over when it is MORE than half full.",
  outro: "Half depends on the bottom number. Half of 12 is 6, half of 7 is 3 and a half.",
  hint: "Count the seats. What is half of that number?",
  tag: "half_is_always_five",
  rounds: [
    { seats: 12 },
    { seats: 7 },
    { canoes: [[5, 12], [4, 7], [7, 16]] },
    { seats: 9 },
    { alt: [{ seats: 16 }, { canoes: [[6, 13], [4, 6], [8, 16], [7, 12]] }, { seats: 14 }] },
  ],
  spares: [{ seats: 18 }, { seats: 5 }, { seats: 4 }, { canoes: [[3, 8], [5, 9], [6, 14]] }, { canoes: [[5, 8], [6, 12], [2, 3]] }],
}));
