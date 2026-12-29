// Giant Cake, Mouse Cake: Tenths to Taste. Skill 4.NF.C.7-2. Decimals can only be compared when the wholes are the same size.
// The known slip: thinking 0.3 of any two cakes is the same amount, or that 0.40 is more than 0.4.
Sidekick.game(Sidekick.shell({
  shell: "giantcake",
  room: "sky",
  title: "Giant Cake, Mouse Cake: Tenths to Taste",
  emoji: "🍰",
  premise: "0.3 of a giant cake and 0.3 of a mouse cake. Is that the same? Taste and see!",
  outro: "0.4 and 0.40 match on the same cake. On different cakes, look out!",
  hint: "One strip is 0.1. It is also ten little squares: 0.10.",
  tag: "decimal_wholes",
  rounds: [
    { share: [3, 10], of: 2, by: 10, trap: 3, dec: true },
    { ice: 40, trap: 4, teach: 2, hint: "Bo has 4 strips. Ice 4 strips of little squares." },
    { fair: [[4, 10], [6, 10]], size: 2, teach: 1, dec: true, ask: "Bo ate 0.4. Pip ate 0.6. Make it fair, then crown!", hint: "Pull the small cake to the same size first." },
    { ice: 70, trap: 7 },
    { alt: [{ share: [2, 10], of: 2, by: 10, trap: 2, dec: true }, { share: [4, 10], of: 2, by: 10, trap: 4, dec: true }, { ice: 30, trap: 3 }, { ice: 90, trap: 9 }] }
  ],
}));
