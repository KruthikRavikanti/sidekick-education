// Mystery Lunchbox: The Same for Everyone. Skill 6.EE.A.3-1.
// The distributive property as the same tray for every friend: 3(x + 2) is three trays, and the child builds the one label 3x + 6 by counting boxes and loose treats.
// The known slip: multiplying only the boxes, so 3(x + 2) becomes 3x + 2
Sidekick.game(Sidekick.shell({
  shell: "lunchbox",
  title: "Mystery Lunchbox: The Same for Everyone",
  emoji: "🎁",
  premise: "Every friend gets the same tray. Make ONE label for all the trays together.",
  outro: "3 lots of (x + 2) is 3 boxes AND 3 lots of 2.",
  hint: "Everyone gets a box. Everyone gets loose ones too. Count both.",
  tag: "distributes_to_first_term_only",
  rounds: [
    { trays: [[1, 2]], times: 3, trap: [3, 2] },
    { trays: [[1, 3]], times: 2, trap: [2, 3] },
    { trays: [[2, 1]], times: 3, trap: [6, 1] },
    { trays: [[1, 2]], times: 4, trap: [4, 2] },
    { alt: [{ trays: [[1, 4]], times: 2, trap: [2, 4] }, { trays: [[2, 2]], times: 3, trap: [6, 2] }, { trays: [[1, 3]], times: 3, trap: [3, 3] }, { trays: [[2, 1]], times: 4, trap: [8, 1] }] }
  ],
}));
