// Power Bank: Pack It to Answer. Skill 7.EE.A.2-2. Equal forms, different jobs: one shows each kit, the other shows each kind.
// The known slip: rewriting without a purpose, or seeing no reason to rewrite.
Sidekick.game(Sidekick.shell({
  shell: "powerbank",
  title: "Power Bank: Pack It to Answer",
  emoji: "🧳",
  premise: "Same parts, different packing. Pack the cases so the answer to the question is right there.",
  outro: "Equal forms have the same total. Pick the one that shows what was asked.",
  hint: "What does the question want to see? One whole kit, or one kind of part?",
  tag: "form_without_purpose",
  rounds: [
    { packs: 3, tiles: ["12", "3"], pics: ["🔊", "🔌"], pre: "$", see: "pack", box: "kit", forms: ["3 × 15", "3 × 12 + 3 × 3"], ask: "3 kits: a $12 speaker and a $3 plug each. What does ONE kit cost?", win: "3 × 15. Each kit costs $15. For n kits, that is 15n." },
    { packs: 3, tiles: ["12", "3"], pics: ["🔊", "🔌"], pre: "$", see: "kind", kinds: 1, box: "kit", forms: ["3 × 15", "3 × 12 + 3 × 3"], ask: "Same order. How much went to speakers, and how much to plugs?", win: "$36 for speakers, $9 for plugs. That is 12n + 3n with n = 3." },
    { packs: 2, tiles: ["L", "W"], see: "pack", box: "half", forms: ["2(L + W)", "2L + 2W"], ask: "Lights around a sign: L, W, L, W. Show the sum of the sides, doubled.", win: "2(L + W): one length and one width, doubled.", why: "2L + 2W is the same total. But we want one L and one W, twice." },
    { packs: 3, tiles: ["x", "2"], see: "pack", box: "friend", forms: ["3(x + 2)", "3x + 6"], ask: "3 friends split 3x + 6 evenly. What does each friend get?", win: "3(x + 2). Each friend gets x and 2 more." },
    { alt: [
      { packs: 3, tiles: ["20", "5"], pics: ["🎫", "🧾"], pre: "$", see: "pack", box: "ticket", forms: ["3 × 25", "3 × 20 + 3 × 5"], ask: "3 people each pay $20 and a $5 fee. What does ONE person pay?", win: "3 × 25. ONE person pays $25." },
      { packs: 3, tiles: ["9", "4"], pics: ["🌯", "🧃"], pre: "$", see: "kind", kinds: 1, box: "meal", forms: ["3 × 13", "3 × 9 + 3 × 4"], ask: "3 meals: a $9 wrap and a $4 drink each. How much was drinks alone?", win: "3 × 9 + 3 × 4. Drinks alone were $12." },
      { packs: 2, tiles: ["a", "b"], see: "kind", kinds: 1, box: "set", forms: ["2(a + b)", "2a + 2b"], ask: "2 sets of a and b. Show how much of each letter there is in all.", win: "2a + 2b. Same total as 2(a + b), but now each letter stands alone." },
    ] },
  ],
}));
