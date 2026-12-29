// Marching Band: Turn It Sideways. Skill 3.OA.B.5-1.
// The known slip: order changes product.
Sidekick.game(Sidekick.shell({
  shell: "marchingband",
  title: "Marching Band: Turn It Sideways",
  emoji: "🎻",
  time: "gold",
  premise: "Swipe the whole band sideways. Did anybody leave? Finish the sign and find out!",
  outro: "6 × 4 and 4 × 6 are the same band, turned sideways.",
  hint: "Turn the band. Did anyone leave?",
  tag: "order_changes_product",
  rounds: [
    { turn: [6, 4], trap: 20 },
    { turn: [3, 9], blank: "factor", trap: 9, why: "9 rows of 9 is far too many. Turn the band and look." },
    { turn: [5, 8], trap: 45 },
    { turn: [7, 4], blank: "factor", trap: 4, why: "4 rows of 4 is only 16. Turn the band and look." },
    { alt: [{ turn: [8, 3], trap: 21 }, { turn: [7, 6], trap: 48 }, { turn: [9, 5], trap: 40 }] },
  ],
}));
