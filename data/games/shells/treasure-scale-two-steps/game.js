// Treasure Scale: Two Steps. Skill 7.EE.B.4-1.
// Solving px + q = r, played with two or three equal chests on a balance scale.
// Adding q instead of taking it away before sharing (2x + 3 = 11 gives 7) is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "scale",
  sky: "night",
  title: "Treasure Scale: Two Steps",
  emoji: "⚖️",
  premise: "Now there is more than one chest, and every chest holds the same. Two steps will crack them.",
  outro: "First take the loose coins off both sides. Then share what is left equally between the chests.",
  hint: "Step 1: take the loose coins off both sides. Step 2: share what is left equally between the chests.",
  tag: "adds_instead_of_subtracts",
  rounds: [
    { boxes: 2, extra: 3, total: 11, trap: 7, show: "letter" },
    { boxes: 2, extra: 4, total: 14, trap: 9, show: "equation" },
    { boxes: 3, extra: 2, total: 14, trap: 12, why: "12 is what is left after you take 2 off both sides. That 12 is shared by 3 chests." },
    { boxes: 2, extra: 6, total: 16, trap: 11 },
    { alt: [{ boxes: 2, extra: 5, total: 17, trap: 11 }, { boxes: 3, extra: 3, total: 18, trap: 7 }, { boxes: 2, extra: 2, total: 18, trap: 10 }, { boxes: 3, extra: 4, total: 19, trap: 15 }] },
  ],
}));
