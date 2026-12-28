// Merch Table: Write the Label. Skill 6.NS.B.4-3. 36 + 8 = 4(9 + 2): four packs, each with 9 and 2.
// The known slip: dividing only one of the two numbers, 4(9 + 8).
Sidekick.game(Sidekick.shell({
  shell: "merchtable",
  title: "Merch Table: Write the Label",
  emoji: "🏷️",
  premise: "Every box needs a neon label that says what is inside. Fill one pack, copy it, light it up.",
  outro: "Take the biggest shared factor out front. Then divide BOTH numbers by it.",
  hints: ["Pick the number of packs first. It must go into both numbers.", "Divide both numbers by the number of packs."],
  tag: "factored_one_term",
  rounds: [
    { label: [36, 8], trap: [4, 9, 8] },
    { label: [18, 12], trap: [6, 3, 12] },
    { label: [30, 45], trap: [5, 6, 9], win: "30 + 45 = 15(2 + 3). The biggest shared factor is out front." },
    { label: [24, 16], start: [8, 3, 16], trap: [8, 3, 16], ask: "The drummer wrote this label for 24 stickers and 16 pins. Fix it.", say: "The drummer divided one number. Fix his label.", win: "24 + 16 = 8(3 + 2). Both numbers were divided by 8.", why: "8 packs of 16 pins would be 128 pins. Divide the 16 by 8 too." },
    { alt: [{ label: [40, 16], trap: [8, 5, 16] }, { label: [27, 18], trap: [9, 3, 18] }, { label: [48, 20], trap: [4, 12, 20] }] }
  ],
}));
