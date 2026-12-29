// Seal Show: Honk Honk. Skill K.OA.A.5-1. Add within 5 without counting every single thing.
// The known slip: counting everything from 1, and losing or gaining one on the way.
Sidekick.game(Sidekick.shell({
  shell: "sealshow",
  title: "Seal Show: Honk Honk",
  emoji: "📯",
  premise: "Honk once for every ball. But look out: big hats drop on top of them!",
  outro: "You know these by heart: 2 and 3 is always 5.",
  hint: "Say the bigger number first. Then count on.",
  tag: "counts_all_or_miscounts",
  tent: "circus",
  rounds: [
    { add: [2, 1], trap: 2 },
    { add: [2, 3], trap: 4 },
    { add: [4, 1], trap: 6 },
    { add: [2, 2], trap: 3 },
    { alt: [
      { add: [3, 2], trap: 4 },
      { add: [1, 4], trap: 4 },
      { add: [1, 3], trap: 5 }
    ] }
  ],
}));
