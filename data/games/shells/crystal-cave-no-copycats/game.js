// Crystal Cave: No Copycats. Skill 4.NF.B.3-2. 5/6 is 1/6 + 4/6 and also 2/6 + 3/6.
// The known slip: only one way comes to mind.
Sidekick.game(Sidekick.shell({
  shell: "crystalcave", sky: "amethyst",
  title: "Crystal Cave: No Copycats",
  emoji: "💎",
  premise: "The cave friends eat crystals. They all get the same amount, but never the same pieces!",
  outro: "One fraction can be broken into parts in many ways.",
  hint: "Crack one crystal near its end. Crack the other near its middle.",
  tag: "only_one_way",
  rounds: [
    { ways: [3, 4], unit: true, hint: "Crack every line. Then each piece is one shard." },
    { ways: [5, 6], rows: 2 },
    { ways: [4, 5], rows: 2 },
    { ways: [6, 8], rows: 3, hint: "One friend could get lots of tiny pieces!" },
    { alt: [{ ways: [5, 8], rows: 3 }, { ways: [7, 8], rows: 3 }, { ways: [6, 6], rows: 3 }] },
  ],
}));
