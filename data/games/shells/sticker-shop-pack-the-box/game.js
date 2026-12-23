// Sticker Shop: Pack the Box. Skill 4.NBT.B.5-1.
// Multiply by one digit with place value: times the tens, times the ones, and regroup ten singles into a strip.
// Dropping the regrouped ten (4 x 23 = 82) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "stickers",
  title: "Sticker Shop: Pack the Box",
  emoji: "⭐",
  premise: "Every sheet needs its stickers! Pack enough for all the sheets.",
  outro: "Times the tens. Times the ones. Ten singles make a new strip.",
  hint: "Add a strip for every strip you see. Then the singles. Ten singles snap into a strip!",
  tag: "drops_the_regroup",
  rounds: [
    { sheets: [3, 24], trap: 62 },
    { sheets: [4, 23], trap: 82 },
    { sheets: [5, 26], trap: 100 },
    { sheets: [3, 124], trap: 362 },
    { alt: [{ sheets: [4, 36], trap: 124 }, { sheets: [6, 15], trap: 60 }, { sheets: [3, 247], trap: 621 }, { sheets: [5, 38], trap: 150 }, { sheets: [2, 168], trap: 226 }] },
  ],
}));
