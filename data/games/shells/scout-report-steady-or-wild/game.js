// Scout Report: Steady or Wild. Skill 6.SP.A.3-2. The range says how spread out the games are, not where the middle is.
// The known slip: mixing up the range and the center.
Sidekick.game(Sidekick.shell({
  shell: "scoutreport",
  title: "Scout Report: Steady or Wild",
  emoji: "🌙",
  premise: "Two players can have the same middle and be nothing alike. Measure who is steady and who is wild.",
  outro: "The center says where the games are. The spread says how far apart they are.",
  hints: ["Spread goes from the lowest game to the highest game.", "Move balls on both sides, so the beam stays level."],
  tag: "range_as_center",
  rounds: [
    { span: [3, 6, 8, 13], trap: [0, 7] },
    { span: [2, 11, 12, 14, 15], trap: [0, 12] },
    { tune: 8, spread: 4, start: [2, 5, 8, 11, 14] },
    { tune: 7, spread: 12, start: [6, 7, 7, 7, 8] },
    { alt: [{ span: [8, 8, 8, 8, 8], trap: [0, 8] }, { tune: 9, spread: 10, start: [7, 8, 9, 10, 11] }, { tune: 6, spread: 3, start: [0, 4, 6, 8, 12] }] }
  ],
}));
