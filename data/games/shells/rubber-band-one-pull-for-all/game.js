// Rubber Band: One Pull for All. Skill 7.RP.A.2-1. x 1, 2, 4 and y 3, 6, 12: always times 3, so one pull from 0 brings everybody into the light.
// The slip: looks for the same amount added. 3 is 2 more than 1, so everybody is carried 2 over. In rounds 3 and 4 the end really has to leave 0.
Sidekick.game(Sidekick.shell({
  shell: "rubberband",
  title: "Rubber Band: One Pull for All",
  emoji: "🎤",
  premise: "One very long sweater for the whole band. Stretch it until every singer stands in a spotlight.",
  outro: "Proportional means times the same number for every pair, starting from 0. Adding the same is something else.",
  hint: "Divide each y by its x. Is it the same number every time?",
  tag: "same_amount_added_is_proportional",
  rounds: [
    { kind: "stretch", x: [1, 2, 4], y: [3, 6, 12] },
    { kind: "stretch", x: [2, 3, 7], y: [5, 7.5, 17.5] },
    { kind: "stretch", x: [1, 3, 4], y: [4, 6, 7], tag: "first_pair_speaks_for_all" },
    { kind: "stretch", x: [1, 3, 6], y: [3, 7, 13], as: "graph", tag: "first_pair_speaks_for_all" },
    { alt: [
      { kind: "stretch", x: [2, 4, 5], y: [8, 16, 20] },
      { kind: "stretch", x: [3, 4, 8], y: [6, 8, 16] },
      { kind: "stretch", x: [2, 3, 6], y: [5, 7, 13], tag: "first_pair_speaks_for_all" }
    ] }
  ],
  spares: [
    { kind: "stretch", x: [1, 2, 5], y: [4, 8, 20] },
    { kind: "stretch", x: [2, 3, 6], y: [6, 9, 18] },
    { kind: "stretch", x: [2, 5, 6], y: [6, 12, 14], tag: "first_pair_speaks_for_all" },
    { kind: "stretch", x: [4, 5, 8], y: [10, 12.5, 20] },
    { kind: "stretch", x: [1, 2, 4], y: [5, 6, 8], tag: "first_pair_speaks_for_all" },
    { kind: "stretch", x: [2, 3, 5], y: [4, 5, 7], tag: "first_pair_speaks_for_all" },
    { kind: "stretch", x: [1, 2, 4], y: [5, 8, 14], as: "graph", tag: "first_pair_speaks_for_all" },
    { kind: "stretch", x: [2, 3, 5], y: [8, 10, 14], as: "graph", tag: "first_pair_speaks_for_all" }
  ]
}));
