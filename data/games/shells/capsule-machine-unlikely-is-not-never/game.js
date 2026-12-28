// Capsule Machine: Unlikely Is Not Never. Skill 7.SP.C.5-2. What a chance near 0, near one half or near 1 means.
// The known slip: thinking that unlikely means impossible.
Sidekick.game(Sidekick.shell({
  shell: "capsules",
  title: "Capsule Machine: Unlikely Is Not Never",
  emoji: "🛸",
  premise: "Every machine needs a word: impossible, unlikely, even chance, likely or certain. Tag them, then run them.",
  outro: "Near 0 is unlikely, but it can happen. Only 0 is impossible.",
  hint: "Is there any gold at all? Is it about half? Is it all gold?",
  tag: "unlikely_means_impossible",
  rounds: [
    { kind: "tags", m: [[0, 10], [1, 10], [9, 10]] },
    { kind: "tags", m: [[10, 20], [1, 20], [12, 12]], extra: ["impossible"], ask: "People read the tag before they pay. Which word fits each?" },
    { kind: "tags", m: [0.9, 0.5, 0.1], extra: ["impossible"], ask: "Painted domes! Only the chance of gold shows. Tag each one." },
    { kind: "tags", m: [[11, 12], [0, 12], [6, 12], [2, 12]], extra: ["certain"], ask: "The boss counts nothing, so you do. Tag every machine." },
    { alt: [
      { kind: "tags", m: [0.05, [8, 8], 0.5, [7, 8]], extra: ["impossible"] },
      { kind: "tags", m: [[5, 10], 0.95, 0, [1, 10]], extra: ["certain"] },
      { kind: "tags", m: [1, [2, 16], [8, 16], 0.85], extra: ["impossible"] }
    ] }
  ],
}));
