// Crystal Cave: Tip the Carts. Skill 4.NF.B.4-2. 3 x 2/5 is 6 shards of 1/5: 6/5.
// The known slip: 6/15, as if the shards got thinner.
Sidekick.game(Sidekick.shell({
  shell: "crystalcave", sky: "amber",
  title: "Crystal Cave: Tip the Carts",
  emoji: "💎",
  premise: "Every mine cart brings the same shards. Pick a rack, tip the carts and light the lamps!",
  outro: "More carts means more shards. The shards stay the same size.",
  hint: "How big is one shard? Pick the rack where it fits one slot.",
  tag: "multiplies_top_and_bottom",
  rounds: [
    { carts: 3, of: [2, 5] },
    { carts: 4, of: [3, 8] },
    { carts: 2, of: [5, 6] },
    { carts: 5, of: [1, 4] },
    { alt: [{ carts: 3, of: [3, 4] }, { carts: 4, of: [2, 3] }, { carts: 5, of: [2, 6] }] },
  ],
}));
