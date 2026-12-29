// Stop Motion: Same-Size Steps. Skill 5.NF.B.3-1. A fraction is a division: 3 tiles in 4 equal steps is 3/4 of a tile each.
// The known slip: writing 4/3, or thinking 3 cannot be divided by 4.
Sidekick.game(Sidekick.shell({
  shell: "stopmotion",
  title: "Stop Motion: Same-Size Steps",
  emoji: "🎬",
  premise: "Make a clay movie! Lump must reach the prop in time, with every step the same size.",
  outro: "3 ÷ 4 is 3/4. Any whole number can be shared, even when the shares are small.",
  hint: "Cut each tile into as many parts as there are snaps. Then share the parts.",
  tag: "fraction_not_division",
  rounds: [
    { tiles: 3, snaps: 4, cut: 4, trap: [4, 4], goal: "🥧", why: "One whole tile each step is too much. 4 steps need 4 tiles." },
    { tiles: 2, snaps: 5, trap: [5, 2], goal: "🎩" },
    { tiles: 5, snaps: 4, trap: [4, 5], goal: "🛹", win: "5 ÷ 4 = 5/4. That is one whole tile and 1/4 more." },
    { tiles: 3, snaps: 6, trap: [6, 3], goal: "🍩" },
    { alt: [{ tiles: 4, snaps: 3, trap: [3, 4], goal: "🏆" }, { tiles: 2, snaps: 3, trap: [3, 2], goal: "🏆" }, { tiles: 5, snaps: 6, trap: [6, 5], goal: "🏆" }] }
  ],
}));
