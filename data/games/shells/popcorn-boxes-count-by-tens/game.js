// Popcorn Boxes: Count by Tens. Skill K.CC.A.1-3. Count by tens to 100.
// The known slip: mixing in ones, 10, 20, 21, 30.
Sidekick.game(Sidekick.shell({
  shell: "popcornbox",
  title: "Popcorn Boxes: Count by Tens",
  emoji: "🍿",
  sky: "night",
  premise: "Bear's popcorn cart fills ten at a time. Count by tens and light up the fair!",
  outro: "10, 20, 30, 40, 50, 60, 70, 80, 90, 100. Every box is ten more.",
  hint: "One box is ten more. Say 10, 20, 30.",
  tag: "counts_by_tens_mixes_in_ones",
  rounds: [
    { kind: "count", to: 40, trap: [2, 1] },
    { kind: "tags", line: [10, 20, 0, 40, 0], tags: [50, 21, 30, 41], trap: [21, 41] },
    { kind: "count", to: 100, start: 50, trap: [5, 5], why: "After 50 comes 60. Every count is a whole box of ten." },
    { kind: "tags", line: [10, 20, 30, 40, 50, 60, 0, 80, 0, 0], tags: [100, 61, 90, 81, 70], trap: [61, 81, 90] },
    { alt: [
      { kind: "tags", line: [10, 0, 30, 40, 0, 60, 70, 0, 90, 100], tags: [50, 11, 80, 20, 41], trap: [11, 41, 80] },
      { kind: "tags", line: [10, 20, 30, 0, 50, 60, 70, 80, 0, 0], tags: [90, 31, 100, 40, 81], trap: [31, 81, 90] },
      { kind: "tags", line: [10, 20, 0, 40, 50, 0, 70, 80, 90, 0], tags: [60, 21, 100, 51, 30], trap: [21, 51, 100] }
    ] }
  ],
}));
