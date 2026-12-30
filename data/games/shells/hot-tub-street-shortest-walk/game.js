// Hot Tub Street: Shortest Walk. Skill 6.SP.A.2-1. A distribution has a center, a spread and a shape.
// The slip: calling the spot halfway between the lowest and the highest number the center.
Sidekick.game(Sidekick.shell({
  shell: "hottub",
  title: "Hot Tub Street: Shortest Walk",
  emoji: "🛁",
  premise: "One hot tub, one frozen street, and everybody in a bathrobe. Park it where the walks are short.",
  outro: "Three things describe data: the center of the crowd, the spread, and the shape.",
  hint: "Forget the empty middle of the street. Find the middle person in the crowd.",
  tag: "center_halfway_between_ends",
  rounds: [
    { job: "park", homes: [3, 4, 4, 5, 5, 5, 6, 19], axis: [1, 21], from: 17 },
    { job: "tent", homes: [2, 13, 14, 14, 15, 15, 16], axis: [0, 18], from: 4, ask: "Walt moved to 2. Park at the center and cover the whole spread." },
    { job: "sled", homes: [5, 6, 6, 7, 7, 7, 8, 10, 19], axis: [4, 21], from: 17, hint: "The long tail is the side where a few people live far out." },
    { job: "sled", homes: [17, 4, 18, 19, 16, 18, 17], axis: [1, 21], from: 7, dark: true, ask: "Power cut! Find center, spread and long tail from the list.", hint: "Put the numbers in order first. Which one is in the middle?" },
    { alt: [
      { job: "sled", homes: [5, 4, 15, 2, 3, 4, 4], axis: [0, 18], from: 13, dark: true, ask: "Seven neighbors, no light. Find center, spread and long tail." },
      { job: "sled", homes: [16, 4, 17, 15, 18, 16, 17], axis: [2, 20], from: 7, dark: true, ask: "Seven neighbors, no light. Find center, spread and long tail." },
      { job: "sled", homes: [8, 20, 6, 9, 8, 7, 10, 6, 8], axis: [4, 22], from: 17, dark: true, ask: "Nine neighbors, no light. Find center, spread and long tail." }] }
  ],
  spares: [
    { job: "park", homes: [3, 14, 15, 15, 16, 16, 17], axis: [1, 19], from: 5 },
    { job: "park", homes: [7, 8, 8, 9, 9, 10, 19], axis: [5, 22], from: 18 },
    { job: "tent", homes: [4, 5, 5, 6, 6, 7, 17], axis: [2, 19], from: 14, ask: "Walt moved to 17. Park at the center and cover the whole spread." },
    { job: "tent", homes: [4, 15, 16, 16, 17, 17, 18, 18, 19], axis: [2, 21], from: 6, ask: "Walt moved to 4. Park at the center and cover the whole spread." },
    { job: "sled", homes: [2, 11, 13, 14, 14, 14, 15, 15, 16], axis: [1, 18], from: 5 },
    { job: "sled", homes: [2, 3, 4, 4, 5, 5, 6, 8, 18], axis: [0, 20], from: 14 }
  ],
}));
