// Dino Parade: One to Twenty. Skill K.CC.A.1-1. Say 1 to 20 in order with no number skipped.
// The known slip: jumping over 13 or 15. The four guided rounds together hatch the whole count from 1 to 20.
Sidekick.game(Sidekick.shell({
  shell: "dinoparade",
  title: "Dino Parade: One to Twenty",
  emoji: "🦕",
  premise: "Baby dinos hatch and march in counting order. Tap the eggs one by one. Do not skip anybody!",
  outro: "1 to 20, and nobody got left out.",
  hint: "Say the numbers out loud. Tap the one you say next.",
  tag: "skips_teen_number",
  place: "meadow",
  rounds: [
    { hatch: [1, 5], also: [6], trap: [1, 2, 4, 5, 6] },
    { hatch: [6, 10], also: [11], trap: [6, 7, 9, 10, 11] },
    { hatch: [11, 15], also: [16, 17], trap: [11, 12, 14, 15, 16] },
    { hatch: [16, 20], also: [21], trap: [16, 18, 19, 20, 21] },
    { alt: [
      { hatch: [13, 17], also: [18, 19], trap: [13, 14, 16, 17, 18] },
      { hatch: [12, 16], also: [17, 18], trap: [12, 14, 15, 16, 17] },
      { hatch: [14, 18], also: [19, 20], trap: [14, 16, 17, 18, 19] }
    ] }
  ],
}));
