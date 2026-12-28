// Constellation: Star Partners. Skill 5.OA.B.3-2. Pair the matching terms and graph them.
// The known slip: pairs terms from different places, such as 3 with 12.
Sidekick.game(Sidekick.shell({
  shell: "constellation",
  title: "Constellation: Star Partners",
  emoji: "⭐",
  premise: "Tie each number in A to its partner in B. Every pair turns into a star!",
  outro: "First goes with first, second with second.",
  hint: "What is first in A? What is first in B? They are partners.",
  tag: "mismatched_terms",
  rounds: [
    { kind: "pairs", a: 3, b: 6, n: 3 },
    { kind: "pairs", a: 2, b: 8, n: 3, mixed: true },
    { kind: "pairs", a: 4, b: 2, n: 4 },
    { kind: "pairs", a: 1, b: 5, n: 4, mixed: true },
    { alt: [{ kind: "pairs", a: 3, b: 9, n: 4, mixed: true }, { kind: "pairs", a: 5, b: 2, n: 4, mixed: true }, { kind: "pairs", a: 2, b: 6, n: 4, mixed: true }] }
  ],
}));
