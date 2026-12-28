// Fizz Lab: Cut Every Part. Skill 4.NF.A.1-2. Cutting every part makes more, smaller parts. The amount does not change.
// The known slip: thinking more pieces means more.
Sidekick.game(Sidekick.shell({
  shell: "fizzlab",
  air: "lilac",
  title: "Fizz Lab: Cut Every Part",
  emoji: "✂️",
  premise: "Cut every part into more parts. Will the fizz go up, down, or stay?",
  outro: "More parts, but smaller ones. The amount stays the same.",
  hint: "You cut the parts. Nobody poured in more fizz.",
  tag: "more_pieces_is_more",
  rounds: [
    { cut: [1, 2], by: 3, trap: 4 },
    { cut: [2, 3], by: 2, trap: 5 },
    { cut: [3, 4], by: 2, trap: 7 },
    { cut: [1, 3], by: 4, trap: 5 },
    { alt: [{ cut: [2, 3], by: 3, trap: 7 }, { cut: [3, 4], by: 3, trap: 10 }, { cut: [2, 5], by: 2, trap: 5 }] }
  ],
}));
