// Ferris Wheel: Easy Order. Skill 3.OA.B.5-2. Any pair can go first, so pick the one that makes a ten.
// The known slip: always going left to right, then getting stuck on 15 × 2.
Sidekick.game(Sidekick.shell({
  shell: "ferriswheel",
  title: "Ferris Wheel: Easy Order",
  emoji: "🎟️",
  premise: "Three numbers to multiply. Which two go first? Join them and watch the riders regroup!",
  outro: "Same riders, any order. Start with the pair that makes a ten.",
  hint: "Which two numbers make 10 or 20? Join those two first.",
  tag: "left_to_right_only",
  sky: "teal",
  rounds: [
    { order: [3, 5, 2], trap: 25 },
    { order: [2, 4, 5], trap: 45 },
    { order: [9, 5, 2], trap: 80 },
    { order: [4, 3, 5], trap: 50 },
    { alt: [{ order: [7, 5, 2], trap: 60 }, { order: [2, 8, 5], trap: 70 }, { order: [5, 9, 2], trap: 80 }] }
  ],
}));
