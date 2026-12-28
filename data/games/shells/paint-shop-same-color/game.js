// Paint Shop: Same Color, Bigger Pot. Skill 6.RP.A.3-1.
// Tables of equivalent ratios, played by tipping real cans over a bigger or smaller pot until the mix hides a chameleon.
// Adding the same amount to both paints (2 and 3 becomes 4 and 5) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "mixer",
  title: "Paint Shop: Same Color, Bigger Pot",
  emoji: "🎨",
  premise: "Norman the chameleon would like to vanish. Paint each wall exactly his color, whatever size the pot is.",
  outro: "To keep the color, make the whole recipe again and again. Do not just add the same to both.",
  hint: "How many times does the recipe fit? Make that many batches of both paints.",
  tag: "adds_instead_of_scaling",
  rounds: [
    { recipe: [2, 3], make: { a: 4 } },
    { recipe: [1, 3], make: { a: 3 } },
    { recipe: [3, 2], pick: [[6, 4], [5, 4], [6, 5]], why: "Adding 2 scoops to each paint changes the color. 6 and 4 is two full batches of 3 and 2." },
    { recipe: [6, 9], make: { a: 2 }, why: "A smaller pot still needs the same recipe. 6 and 9 is three batches of 2 and 3." },
    { alt: [{ recipe: [2, 5], make: { a: 6 } }, { recipe: [3, 4], make: { a: 9 } }, { recipe: [4, 3], make: { b: 9 } }, { recipe: [2, 3], make: { a: 8 } }] },
  ],
}));
