// Giant Cake, Mouse Cake: Crumb Stories. Skill 4.NF.B.3-4. Adding parts of one whole keeps the size of the parts.
// The known slip: adding the bottom numbers too, as if there were two cakes.
Sidekick.game(Sidekick.shell({
  shell: "giantcake",
  room: "honey",
  title: "Giant Cake, Mouse Cake: Crumb Stories",
  emoji: "🧁",
  premise: "Pip nibbles, Bo gulps. Show how much of the cake each story tells!",
  outro: "Same cake, same pieces. Only the number of pieces changes.",
  hint: "The pieces do not change size. Count how many there are.",
  tag: "adds_the_bottoms",
  rounds: [
    { story: [3, 2], d: 8, trap: "cut" },
    { story: [2, 3], d: 6, path: true, trap: "cut" },
    { story: [5, -2], asLeft: true, d: 6, trap: 2, teach: 1, hint: "Start with 5 pieces. Take 2 away." },
    { story: [7, -4], asLeft: true, d: 10, trap: 4, hint: "Slide back 4 pieces. How many are left?" },
    { alt: [{ story: [1, 2, 3], d: 8, trap: "cut" }, { story: [4, 3], d: 10, path: true, trap: "cut" }, { story: [3, 4], d: 8, path: true, trap: "cut" }] }
  ],
}));
