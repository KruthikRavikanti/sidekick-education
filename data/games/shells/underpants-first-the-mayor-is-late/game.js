// Underpants First: The Mayor Is Late. Skill 5.OA.A.1-2. Evaluate expressions with grouping symbols.
// The mistake: brackets first, and then simply from left to right, so 20 - (1 + 4) x 3 becomes 15 x 3.
Sidekick.game(Sidekick.shell({
  shell: "underpants",
  title: "Underpants First: The Mayor Is Late",
  emoji: "🩲",
  premise: "Mayor Bruno is late for his own parade. Hand him his clothes in the right order, before the screen falls!",
  outro: "Brackets first. Then times and dividing. Plus and minus come last, from left to right.",
  hint: "Brackets first. Is there a times or a dividing left? That one is next.",
  tag: "starts_left_after_the_brackets",
  rounds: [
    { dress: "20 - (1 + 4) x 3" },
    { dress: "3 + 4 x (7 - 5)" },
    { dress: "18 - (9 - 3) / 2" },
    { dress: "2 x [12 - (1 + 2) x 3]" },
    { alt: [{ dress: "15 - (1 + 2) x 4" }, { dress: "24 - (8 + 4) + 5", tag: "plus_before_minus" }, { dress: "30 - (8 + 4) / 6" }] }
  ],
  spares: [
    { dress: "17 - (10 - 8) x 4" },
    { dress: "19 - (3 + 2) x 3" },
    { dress: "6 + 5 x (9 - 7)" },
    { dress: "25 - (9 + 6) / 5" },
    { dress: "2 x [13 - (2 + 1) x 3]" },
    { dress: "2 x [18 - (2 + 4) / 3]" }
  ],
}));
