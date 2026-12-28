// Crystal Cave: Crack a Whole One. Skill 4.NF.B.3-3. Mixed numbers with like bottoms: 5 fifths fill a lamp, a whole cracks into 4 fourths.
// The known slip: 3 1/4 - 1 3/4 = 2 2/4 (the small part from the big part), or a new whole that gets lost.
Sidekick.game(Sidekick.shell({
  shell: "crystalcave", sky: "sapphire",
  title: "Crystal Cave: Crack a Whole One",
  emoji: "💎",
  premise: "Fill the cave lamps, or empty them. Not enough shards? Crack a whole crystal!",
  outro: "A full lamp of shards is 1 whole. A whole cracks back into shards.",
  hint: "Look at the bottom number. That many shards make one whole.",
  tag: "regroups_the_whole_wrongly",
  rounds: [
    { from: [2, 3, 5], add: [1, 4, 5], trap: 17 },
    { from: [3, 1, 4], take: [1, 3, 4], trap: 10, hint: "Only 1 shard is loose. Crack a whole crystal into 4 more." },
    { from: [1, 5, 8], add: [2, 3, 8], trap: 24, hint: "5 shards and 3 shards fill a lamp of 8." },
    { from: [4, 0, 3], take: [1, 2, 3], trap: 10, ask: "4 − 1{2/3} = ?", hint: "There are no loose shards at all. Crack a whole one!" },
    { alt: [{ from: [3, 2, 6], take: [1, 5, 6], trap: 15 }, { from: [2, 4, 5], add: [1, 3, 5], trap: 17 }, { from: [4, 1, 8], take: [2, 5, 8], trap: 20 }] },
  ],
}));
