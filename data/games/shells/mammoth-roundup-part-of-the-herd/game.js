// Mammoth Roundup: Part of the Herd. Skill 5.NF.B.4-1. 2/3 of 12: make 3 equal rows, then bring in 2 of them.
// The known slip: finds one part and stops (12 ÷ 3 = 4 for 2/3 of 12).
Sidekick.game(Sidekick.shell({
  shell: "mammoths",
  title: "Mammoth Roundup: Part of the Herd",
  emoji: "🐭",
  premise: "Only part of the herd fits in the warm pen. You are the tiny mouse. Chase in just the right part!",
  outro: "The bottom number makes equal groups. The top number says how many to take.",
  hint: "Make equal groups first. The bottom number says how many.",
  tag: "stops_at_one_part",
  sky: "night",
  wears: ["🎩", "👑", "⭐", "🎀", "🧢", "🌻"],
  rounds: [
    { herd: 12, part: [1, 4], trap: 4 },
    { herd: 12, part: [2, 3], trap: 4 },
    { herd: 16, part: [3, 4], trap: 4, hint: "16 in 4 equal groups is 4 each. You need 3 groups." },
    { herd: 15, part: [3, 5], trap: 3, hint: "15 in 5 equal groups is 3 each. You need 3 groups." },
    { alt: [{ herd: 20, part: [3, 4], trap: 5 }, { herd: 18, part: [5, 6], trap: 3 }, { herd: 20, part: [2, 5], trap: 4 }] },
  ],
}));
