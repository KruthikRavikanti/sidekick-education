// Snowball Roll: Easy Pair First. Skill 2.NBT.B.6-2. Use properties to choose an easy order.
// The known slip: always adding left to right.
Sidekick.game(Sidekick.shell({
  shell: "snowroll",
  title: "Snowball Roll: Easy Pair First",
  emoji: "🛷",
  sky: "aurora",
  premise: "Load the sled for a night ride. A pair that ends in 0 rides smoothly!",
  outro: "Add in any order. Look for ones that make ten, like 18 and 12.",
  hint: "Look at the ones digits. Which two make ten?",
  tag: "adds_in_written_order_only",
  rounds: [
    { kind: "sled", nums: [18, 35, 12] },
    { kind: "sled", nums: [27, 40, 13] },
    { kind: "sled", nums: [16, 25, 34, 15] },
    { kind: "sled", nums: [53, 19, 27] },
    { alt: [
      { kind: "sled", nums: [36, 17, 24] },
      { kind: "sled", nums: [21, 45, 19] },
      { kind: "sled", nums: [14, 37, 26] }
    ] }
  ],
}));
