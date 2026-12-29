// Robot Chef: Do Not Solve It. Skill 5.OA.A.2-2. Say how an expression compares without working it out.
// The known slip: has to compute first, or says 3 more for 3 times.
Sidekick.game(Sidekick.shell({
  shell: "robotchef",
  title: "Robot Chef: Do Not Solve It",
  emoji: "🍽️",
  premise: "The box of food stays shut. Build the order anyway!",
  outro: "You can see how big it is without solving it.",
  hints: ["× makes more whole boxes. ÷ cuts a box into equal parts.", "+ adds little crumbs, one for each."],
  tag: "must_compute_to_compare",
  rounds: [
    { kind: "size", order: "3 × (1,846 + 250)", box: "1,846 + 250", boxes: 3, trap: [1, 1, 3] },
    { kind: "size", order: "(56 + 12) ÷ 4", box: "56 + 12", boxes: 1, cut: 4, trap: [4, 1, 0] },
    { kind: "size", order: "(725 + 90) + 5", box: "725 + 90", boxes: 1, crumbs: 5, trap: [5, 1, 0] },
    { kind: "size", order: "2 × (914 − 38) + 3", box: "914 − 38", boxes: 2, crumbs: 3, trap: [5, 1, 0] },
    { alt: [{ kind: "size", order: "4 × (3,207 + 518)", box: "3,207 + 518", boxes: 4, trap: [1, 1, 4] }, { kind: "size", order: "(640 + 75) ÷ 5", box: "640 + 75", boxes: 1, cut: 5, trap: [5, 1, 0] }, { kind: "size", order: "5 × (2,350 − 99)", box: "2,350 − 99", boxes: 5, trap: [1, 1, 5] }] }
  ],
}));
