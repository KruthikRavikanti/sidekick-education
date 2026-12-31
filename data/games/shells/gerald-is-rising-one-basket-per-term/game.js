// Gerald Is Rising: One Basket per Term. Skill 6.EE.A.2-2. Name parts of an expression: a term is everything that is multiplied together.
// The mistake: every number and every letter counts as a term of its own, so 2a + 5b + 4 has 5 terms. (Eedi 19092)
Sidekick.game(Sidekick.shell({
  shell: "geraldrises",
  title: "Gerald Is Rising: One Basket per Term",
  emoji: "🧺",
  premise: "The dough has to sleep before it is baked. Every term gets one basket, and Gerald is very strict about it.",
  outro: "Plus and minus hold terms apart. What is multiplied, like 5b, is one term.",
  hint: "Look for the plus and minus signs. They stand between the terms.",
  tag: "every_symbol_is_a_term",
  rounds: [
    { kind: "basket", t: "3 x + 7" },
    { kind: "basket", t: "2 a + 5 b + 4" },
    { kind: "basket", t: "6 x y + 8" },
    { kind: "basket", t: "n + 4 p − 2 r + 9" },
    { alt: [
      { kind: "basket", t: "7 + 4 a b + 3 c" },
      { kind: "basket", t: "2 x y + 5 z − 8" },
      { kind: "basket", t: "6 m − 3 r s + 1" }
    ] }
  ],
  spares: [
    { kind: "basket", t: "8 + 4 w" },
    { kind: "basket", t: "5 k − 2" },
    { kind: "basket", t: "9 + 2 c + 7 d" },
    { kind: "basket", t: "6 m − 3 n + 1" },
    { kind: "basket", t: "5 + 3 g h" },
    { kind: "basket", t: "4 a b − 9" },
    { kind: "basket", t: "3 d + w + 5 y − 2" },
    { kind: "basket", t: "8 − 2 b + 6 c + h" }
  ]
}));
