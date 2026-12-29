// Tightrope Circus: Knots and Spaces. Skill 3.NF.A.2-1. Split 0 to 1 into equal parts to find a unit fraction. The known slip: counting marks, not spaces.
Sidekick.game(Sidekick.shell({
  shell: "tightrope",
  title: "Tightrope Circus: Knots and Spaces",
  emoji: "🪢",
  premise: "Tie knots to cut the rope into equal spaces. Careful: count the spaces, not the knots!",
  outro: "4 equal spaces need only 3 knots. The first knot is one fourth.",
  hint: "Count the spaces between the knots, from 0 all the way to 1.",
  tag: "counts_marks_not_spaces",
  tent: "#3b2a6b",
  rounds: [
    { split: 4 },
    { split: 3 },
    { split: 8 },
    { split: 2, hint: "Two spaces. How many knots do you need for that?" },
    { alt: [{ split: 6 }, { split: 8 }, { split: 5 }] }
  ],
}));
