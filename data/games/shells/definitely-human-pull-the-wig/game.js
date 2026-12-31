// Definitely Human: Pull the Wig. Skill 8.SP.A.1-3. Clusters and outliers.
// The mistake: calling the biggest value the outlier, though it follows the pattern. Here that is Dave, and his hair is real.
Sidekick.game(Sidekick.shell({
  shell: "definitelyhuman",
  title: "Definitely Human: Pull the Wig",
  emoji: "👽",
  premise: "Aliens land in wigs, but they never read how hair works. Find the hair that does not fit, and pull.",
  outro: "An outlier is far from the pattern or from every cluster. The biggest value can fit just fine.",
  hint: "See where most dots go. Then look for a dot that does not go with them.",
  tag: "biggest_is_the_outlier",
  rounds: [
    { kind: "line", x: "months", who: [[1, 3], [3, 5], [6, 10], [8, 12], [11, 17], [13, 19], [15, 23], [18, 28]], odd: [[4, 20]] },
    { kind: "line", x: "months", who: [[2, 4], [4, 8], [7, 11], [9, 15], [10, 17], [14, 21], [17, 26]], odd: [[15, 5]], hint: "A wig can be too short as well. Who should have longer hair by now?" },
    { kind: "bunch", x: "pool", groups: [["swim team", [[14, 2], [15, 5], [16, 1], [17, 4], [19, 3], [18, 6]]], ["metal band", [[1, 24], [2, 27], [3, 22], [4, 26], [5, 29], [5, 23]]]], odd: [[9, 13]], hint: "Find the two bunches first. Which dot is alone?" },
    { kind: "line", x: "cuts", who: [[0, 28], [1, 25], [3, 21], [4, 20], [6, 15], [8, 12], [10, 8], [12, 4]], odd: [[2, 8], [9, 25]], hint: "More haircuts, shorter hair. Two passengers do not follow that." },
    { alt: [
      { kind: "line", x: "tonic", who: [[1, 6], [3, 8], [5, 12], [8, 15], [10, 19], [13, 22], [16, 26], [18, 29]], odd: [[3, 22], [17, 9]] },
      { kind: "bunch", x: "drums", groups: [["choir", [[1, 4], [2, 8], [3, 6], [4, 3], [5, 7]]], ["rock drummers", [[14, 25], [15, 22], [16, 27], [17, 24], [18, 29]]]], odd: [[4, 23], [16, 7]] },
      { kind: "line", x: "cap", big: true, who: [[1, 24], [2, 22], [3, 20], [5, 17], [6, 15], [8, 11], [9, 10], [11, 6]], odd: [[9, 28]], tag: "pulls_who_fits" }
    ] }
  ],
  spares: [
    { kind: "line", x: "cap", who: [[0, 27], [2, 23], [3, 21], [5, 17], [6, 16], [8, 11], [9, 10], [11, 5]], odd: [[1, 9], [10, 22]] },
    { kind: "line", x: "months", who: [[1, 2], [4, 6], [5, 9], [9, 13], [12, 18], [14, 22], [16, 24], [19, 29]], odd: [[8, 25]] },
    { kind: "line", x: "tonic", who: [[2, 5], [4, 9], [6, 11], [9, 16], [11, 18], [14, 23], [17, 27]], odd: [[13, 6]] },
    { kind: "bunch", x: "pool", groups: [["water polo team", [[13, 4], [15, 2], [16, 5], [17, 1], [18, 4]]], ["folk band", [[1, 20], [2, 23], [3, 19], [4, 24], [5, 21]]]], odd: [[16, 19]] },
    { kind: "bunch", x: "drums", groups: [["office workers", [[1, 7], [2, 4], [3, 9], [4, 6], [5, 4]]], ["rock drummers", [[14, 23], [15, 27], [16, 21], [17, 25], [19, 24]]]], odd: [[10, 14]] }
  ]
}));
