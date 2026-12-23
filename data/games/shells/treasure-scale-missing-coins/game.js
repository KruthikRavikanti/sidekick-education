// Treasure Scale: Missing Coins. Skill 1.OA.D.8-1.
// Finding the unknown in a + ? = c, played with a mystery chest on a balance scale and small numbers.
// Adding the two numbers you can see (3 + ? = 7 gives 10) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "scale",
  letter: "?",
  title: "Treasure Scale: Missing Coins",
  emoji: "⚖️",
  premise: "Some coins are hiding in the chest. The scale is level, so both sides have the same.",
  outro: "Both sides are the same. Take away the coins you can see, and what is left is in the chest.",
  hint: "Take one coin off both sides until the chest is alone. Count what is left on the other side.",
  tag: "adds_both_numbers",
  rounds: [
    { boxes: 1, extra: 2, total: 5, trap: 7, ask: "Both sides are the same. How many coins are hiding in the chest?" },
    { boxes: 1, extra: 3, total: 7, trap: 10, ask: "Both sides are the same. How many coins are hiding in the chest?" },
    { boxes: 1, extra: 4, total: 9, trap: 13, ask: "Both sides are the same. How many coins are hiding in the chest?" },
    { boxes: 1, extra: 5, total: 8, trap: 13, ask: "Both sides are the same. How many coins are hiding in the chest?" },
    { alt: [{ boxes: 1, extra: 2, total: 8, trap: 10 }, { boxes: 1, extra: 6, total: 9, trap: 15 }, { boxes: 1, extra: 3, total: 10, trap: 13 }, { boxes: 1, extra: 4, total: 6, trap: 10 }] },
  ],
}));
