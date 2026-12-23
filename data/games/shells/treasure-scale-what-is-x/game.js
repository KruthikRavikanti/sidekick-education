// Treasure Scale: What Is x? Skill 6.EE.B.7-1.
// Solving x + p = q, played with a mystery chest on a balance scale. The chest becomes "x" in round 2 and the
// equation appears in round 3. Adding p to the other side instead of taking it away (x + 4 = 9 gives 13) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "scale",
  title: "Treasure Scale: What Is x?",
  emoji: "⚖️",
  premise: "The pirates locked their coins in a chest. The scale balances, so you can work out what is inside.",
  outro: "x is just a number we do not know yet. Take the same off both sides and x is left alone.",
  hint: "Take the loose coins off the left. Take the same number off the right. What is left balances the chest.",
  tag: "adds_instead_of_subtracts",
  rounds: [
    { boxes: 1, extra: 3, total: 8, trap: 11 },
    { boxes: 1, extra: 4, total: 9, trap: 13 },
    { boxes: 1, extra: 6, total: 13, trap: 19 },
    { boxes: 1, extra: 5, total: 14, trap: 19 },
    { alt: [{ boxes: 1, extra: 7, total: 12, trap: 19 }, { boxes: 1, extra: 4, total: 15, trap: 19 }, { boxes: 1, extra: 8, total: 11, trap: 19 }, { boxes: 1, extra: 6, total: 10, trap: 16 }] },
  ],
}));
