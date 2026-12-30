// Mouse Moon: Crank It Out. Skill 4.NF.B.3-3. Mixed numbers with the same bottom: make them, add them, take them away.
// The known slip: 2 3/5 read as 23/5, the digits run together.
Sidekick.game(Sidekick.shell({
  shell: "mousemoon", sky: "rose",
  title: "Mouse Moon: Crank It Out",
  emoji: "🐭",
  premise: "Turn the cheese machine! One click is one slice. One full turn is one whole cheese.",
  outro: "2 {3/5} is 2 whole cheeses and 3 fifths. That is 13 fifths, not 23.",
  hint: "First the whole cheeses: one full turn for each. Then the single clicks.",
  tag: "digits_run_together",
  rounds: [
    { crank: [2, 3, 5] },
    { crank: [1, 3, 4] },
    { crank: [2, 3, 5], more: [1, 4] },
    { crank: [3, 1, 4], less: [1, 3] },
    { alt: [{ crank: [2, 1, 3], more: [1, 2] }, { crank: [1, 5, 6], more: [2, 2] }, { crank: [1, 2, 4], more: [1, 3] }] },
  ],
  spares: [{ crank: [2, 1, 6] }, { crank: [3, 2, 3] }, { crank: [1, 2, 5] }, { crank: [3, 2, 5], less: [1, 4] }, { crank: [4, 1, 3], less: [1, 2] }, { crank: [1, 3, 8], more: [1, 7] }, { crank: [2, 5, 8], more: [1, 6] }],
}));
