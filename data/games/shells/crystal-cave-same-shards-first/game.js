// Crystal Cave: Same Shards First. Skill 5.NF.A.1-3. 3 1/4 - 1 2/3: cut to twelfths, then crack a whole into 12.
// The known slip: taking the small part from the big part (2 5/12), or cracking a whole into 10.
Sidekick.game(Sidekick.shell({
  shell: "crystalcave", sky: "ruby",
  title: "Crystal Cave: Same Shards First",
  emoji: "💎",
  premise: "Halves and thirds do not mix. Cut them to the same shards, then fill or empty the lamps!",
  outro: "Make the shards the same size first. Then a whole is that many shards.",
  hint: "Turn the wheel until the shards match. Then count them.",
  tag: "regroups_before_matching",
  rounds: [
    { from: [2, 1, 2], add: [1, 2, 3], trap: 19 },
    { from: [3, 1, 4], take: [1, 2, 3], trap: 29, hint: "A whole cracks into 12 shards here, not 10." },
    { from: [1, 3, 4], add: [1, 1, 2], trap: 9, hint: "Halves can be cut into fourths." },
    { from: [4, 1, 2], take: [2, 5, 6], trap: 14, hint: "3 shards are loose and you need 5. Crack a whole one!" },
    { alt: [{ from: [3, 1, 3], take: [1, 1, 2], trap: 13 }, { from: [2, 2, 3], add: [1, 3, 4], trap: 41 }, { from: [4, 1, 4], take: [2, 2, 3], trap: 29 }] },
  ],
}));
