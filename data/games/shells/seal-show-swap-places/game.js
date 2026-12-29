// Seal Show: Swap Places. Skill 1.OA.B.3-1. 3 + 8 has the same total as 8 + 3.
// The known slip: the total changes when the order changes.
Sidekick.game(Sidekick.shell({
  shell: "sealshow",
  title: "Seal Show: Swap Places",
  emoji: "🚩",
  premise: "8 balls and 3 balls make a row of 11. Swap the seals. Where will the new row end?",
  outro: "Swap the order as much as you like. The total stays.",
  hint: "Did a ball come? Did a ball leave? Then the row is as long as before.",
  tag: "order_changes_the_sum",
  tent: "gold",
  rounds: [
    { swap: [5, 2], trap: 6 },
    { swap: [8, 3], trap: 12 },
    { swap: [9, 6], trap: 14 },
    { swap: [4, 9], trap: 15 },
    { alt: [
      { swap: [9, 5], trap: 13 },
      { swap: [7, 9], trap: 17 },
      { swap: [8, 4], trap: 11 }
    ] }
  ],
}));
