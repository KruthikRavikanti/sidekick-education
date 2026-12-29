// Hype Index: Rope Off. Skill 8.SP.A.1-3. Clusters and outliers.
// The known slip: not noticing the outlier. Here a rope that takes it in has to stretch across empty space.
Sidekick.game(Sidekick.shell({
  shell: "hypeindex",
  title: "Hype Index: Rope Off",
  emoji: "🎯",
  premise: "The crowd has split into groups. Rope off each one, and spot the pair that belongs to nobody.",
  outro: "Dots that bunch up are a cluster. A dot far from all the rest is an outlier.",
  hint: "Swipe over the dots that sit close together. A far one stays outside.",
  tag: "ignores_the_outlier",
  tone: 2,
  rounds: [
    { rope: [[[1, 6], [2, 7], [3, 7.5], [4, 8.5]]], lone: [[5, 2]], ask: "One price looks odd. Rope off the group, leave it out.", y: ["price", 100, 10, "$"], why: "Hype 5 for $20? That dot is far below the rest. Leave it outside." },
    { rope: [[[1, 2], [2, 3], [1.4, 0.9], [2.7, 1.8], [3.1, 3.1]], [[7, 7], [8, 8], [7.4, 9.1], [8.8, 6.6], [9.2, 8.7]]], ask: "Bargain hunters and hype hunters. Rope off each group.", hint: "There is a wide empty space in the middle. How many groups is that?" },
    { rope: [[[1, 8], [2, 9.1], [1.5, 6.8], [2.7, 7.7]], [[7, 2], [8, 3], [7.4, 0.9], [8.7, 1.6], [9.2, 3.1]]], lone: [[8.4, 8.8]], ask: "Somebody bought something wild. Rope each group, leave it out.", hint: "Two groups. Then look for a dot that is far from both." },
    { rope: [[[2, 3], [3, 4], [4, 4.6], [5, 5.6], [6, 6.2], [7, 7.2]]], lone: [[1.2, 8.8], [9, 1.2]], hint: "Most dots climb together. Two of them do not." },
    { alt: [
      { rope: [[[1, 4], [2, 5], [1.4, 6.1], [2.8, 6]], [[7, 6], [8, 7], [7.4, 8.1], [8.8, 8.2]]], lone: [[5, 1.2]] },
      { rope: [[[1, 9], [2, 8], [3, 7.4], [4, 6.2], [5, 5.6], [6, 4.4]]], lone: [[8.6, 9]] },
      { rope: [[[1, 1.4], [2, 2.4], [2.8, 1.2]], [[5, 5], [6, 6], [6.8, 4.8], [5.8, 4]]], lone: [[1.4, 8.8], [9.2, 9]] }
    ] }
  ],
}));
