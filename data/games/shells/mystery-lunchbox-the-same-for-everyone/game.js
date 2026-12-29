// Mystery Lunchbox: The Same for Everyone. Skill 6.EE.A.3-1.
// The distributive property as the same order for every gull: 3(x + 2) is three orders, and the child pulls 3 boxes and 6 loose treats onto one tray, 3x + 6.
// The known slip: multiplying only the boxes, so 3(x + 2) becomes 3x + 2
Sidekick.game(Sidekick.shell({
  shell: "lunchbox",
  title: "Mystery Lunchbox: The Same for Everyone",
  emoji: "🎁",
  premise: "Every gull wants the same order. Pack ONE tray for all of them.",
  outro: "3 lots of (x + 2) is 3 boxes AND 3 lots of 2.",
  hint: "Every gull gets a box. Every gull gets loose ones too. Count both.",
  tag: "distributes_to_first_term_only",
  rounds: [
    { trays: [[1, 2]], times: 3, trap: [3, 2] },
    { trays: [[1, 3]], times: 2, trap: [2, 3] },
    { trays: [[2, 1]], times: 3, trap: [6, 1] },
    { trays: [[1, 2]], times: 4, trap: [4, 2] },
    { alt: [{ trays: [[1, 4]], times: 2, trap: [2, 4] }, { trays: [[2, 2]], times: 3, trap: [6, 2] }, { trays: [[1, 3]], times: 3, trap: [3, 3] }, { trays: [[2, 1]], times: 4, trap: [8, 1] }] }
  ],
}));
