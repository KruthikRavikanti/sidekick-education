// Werewolf Wedding: Howl for Cousins. Skill 4.MD.A.2-2. How many halves, thirds or fourths of a liter, a yard or a pound are in what there is?
// The mistake: half of the amount is taken. 4 liters and 1/2 liter for each gives 2 and not 8.
Sidekick.game(Sidekick.shell({
  shell: "werewolfwedding",
  title: "Werewolf Wedding: Howl for Cousins",
  emoji: "🐺",
  premise: "Kevin howls, and his cousins come running. Call just enough of them to use everything up!",
  outro: "How many halves are in 4? Each whole makes 2, so 4 wholes make 8.",
  hint: "Look at one whole. How many cousins is it enough for?",
  tag: "takes_half_not_how_many_halves",
  rounds: [
    { kind: "howl", goods: "shampoo", have: 4, part: 2 },
    { kind: "howl", goods: "ribbon", have: 3, part: 3 },
    { kind: "first", goods: "sausage", have: 6, gone: 2, part: 4 },
    { kind: "howl", goods: "shampoo", have: 10, part: 2, dec: true },
    { alt: [
      { kind: "first", goods: "ribbon", have: 7, gone: 1, part: 2 },
      { kind: "howl", goods: "sausage", have: 8, each: 2, tag: "counts_halves_for_wholes" },
      { kind: "first", goods: "shampoo", have: 8, gone: 2, part: 3 }
    ] }
  ],
  spares: [
    { kind: "howl", goods: "ribbon", have: 9, each: 3, tag: "counts_halves_for_wholes" },
    { kind: "howl", goods: "sausage", have: 9, part: 3 },
    { kind: "howl", goods: "shampoo", have: 2, part: 2 },
    { kind: "howl", goods: "shampoo", have: 5, part: 5, dec: true },
    { kind: "first", goods: "ribbon", have: 15, gone: 1, part: 2 },
    { kind: "first", goods: "sausage", have: 13, gone: 1, part: 2 }
  ]
}));
