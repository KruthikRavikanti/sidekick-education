// Sync or Swim: Same Move Twice. Skill 6.EE.B.7-1. x + p = q and x - p = q.
// The mistake: undoing p next to x and leaving the other side as it was, so x + 7 = 19 becomes x = 19.
Sidekick.game(Sidekick.shell({
  shell: "syncorswim",
  title: "Sync or Swim: Same Move Twice",
  emoji: "🥇",
  premise: "Two pools of old gentlemen must dance in sync. Get the hut called x alone, but keep both pools equal.",
  outro: "What you do on one side of an equation, do on the other side too. Then it stays equal.",
  hint: "The badge shows what one pool did. Does the other pool show the same badge?",
  tag: "clears_one_side_only",
  rounds: [
    { kind: "sync", eq: "x + 7 = 19" },
    { kind: "sync", eq: "n - 5 = 13", hint: "5 of the hut's people are missing. Call them in, here and there." },
    { kind: "sync", eq: "24 = m + 8", hint: "The hut is in the lower pool now. The rule is the same." },
    { kind: "sync", eq: "k + 14 = 37", half: true },
    { alt: [
      { kind: "sync", eq: "y + 12 = 33" },
      { kind: "sync", eq: "31 = w - 6" },
      { kind: "sync", eq: "x + 11 = 40" }
    ] }
  ],
  spares: [
    { kind: "sync", eq: "x + 6 = 17" },
    { kind: "sync", eq: "20 = n + 5" },
    { kind: "sync", eq: "m - 4 = 21" },
    { kind: "sync", eq: "k - 8 = 15" },
    { kind: "sync", eq: "k - 9 = 17", half: true },
    { kind: "sync", eq: "y + 15 = 48" }
  ]
}));
