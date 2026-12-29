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
    { cut: [1, 2], by: 3, trap: 4, ask: "Mice take tiny sips. Cut each part in 3! Where is the fizz now?" },
    { cut: [2, 3], by: 2, trap: 5, ask: "Two birds share. Cut each part in 2! Where is the fizz now?" },
    { cut: [3, 4], by: 2, trap: 7, ask: "Two worms share. Cut each part in 2! Where is the fizz now?" },
    { cut: [1, 3], by: 4, trap: 5, ask: "Four bugs share. Cut each part in 4! Where is the fizz now?" },
    { alt: [{ cut: [2, 3], by: 3, trap: 7, ask: "Three frogs share. Cut each part in 3! Where is the fizz now?" }, { cut: [3, 4], by: 3, trap: 10, ask: "Three snails share. Cut each part in 3! Where is the fizz now?" }, { cut: [2, 5], by: 2, trap: 5, ask: "Two bees share. Cut each part in 2! Where is the fizz now?" }] }
  ],
}));
