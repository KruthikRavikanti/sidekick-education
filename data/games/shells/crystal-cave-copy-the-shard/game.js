// Crystal Cave: Copy the Shard. Skill 4.NF.B.4-1. 3/4 is 3 copies of 1/4.
// The known slip: 3/4 = 3 x 4, or the two numbers swapped, 4 x 1/3.
Sidekick.game(Sidekick.shell({
  shell: "crystalcave", sky: "emerald",
  title: "Crystal Cave: Copy the Shard",
  emoji: "💎",
  premise: "The press can copy one shard as often as you like. Copy it until it fills the shape!",
  outro: "5/8 is five copies of 1/8.",
  hint: "The bottom number tells you which shard. The top tells you how many.",
  tag: "swaps_copies_and_size",
  rounds: [
    { copy: [3, 4], units: [3, 4, 5], trap: [4, 3] },
    { copy: [5, 8], units: [5, 6, 8], trap: [8, 5] },
    { copy: [2, 3], units: [2, 3, 4], trap: [3, 2] },
    { copy: [7, 5], units: [5, 6, 7], trap: [5, 7], hint: "This shape is longer than 1 whole. Keep copying!" },
    { alt: [{ copy: [5, 6], units: [5, 6, 8], trap: [6, 5] }, { copy: [4, 3], units: [3, 4, 6], trap: [3, 4] }, { copy: [7, 10], units: [7, 8, 10], trap: [10, 7] }] },
  ],
}));
