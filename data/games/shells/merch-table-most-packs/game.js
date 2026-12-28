// Merch Table: Most Packs. Skill 6.NS.B.4-1. The most matching packs with nothing left over is the greatest common factor.
// The known slip: giving the least common multiple, or stopping at a smaller common factor.
Sidekick.game(Sidekick.shell({
  shell: "merchtable",
  title: "Merch Table: Most Packs",
  emoji: "🎸",
  premise: "Loud Toast needs a van that runs. Turn the leftover stickers and pins into packs and sell them all.",
  outro: "The greatest common factor is the biggest number that goes into both.",
  hints: ["Every pack must match. Look for a number that goes into both piles.", "Nothing left over? Check if every pack can split again."],
  tag: "gcf_or_lcm",
  rounds: [
    { pack: [8, 12], trap: 24 },
    { pack: [18, 30], trap: 3 },
    { split: [36, 48], trap: 4 },
    { pack: [9, 16], trap: 9, max: 18, win: "Only 1 goes into both 9 and 16. So it is one mega pack.", why: "9 goes into 9, but not into 16. It has to go into both." },
    { alt: [{ pack: [12, 36], trap: 36, max: 36 }, { pack: [27, 45], trap: 3 }, { pack: [24, 40], trap: 4 }] }
  ],
}));
