// Train Trip: Count the Jumps. Skill 2.MD.B.6-2.
// The same idea as the template game "Deer Leaps", played through the train shell.
// Sums and differences as jumps on a number line. Counting the starting tick as the first jump is the known slip.
Sidekick.game(Sidekick.shell({
  shell: "train",
  title: "Train Trip: Count the Jumps",
  emoji: "🚂",
  premise: "Ride the train to the big city. At every stop, work out where the train or its load should end up.",
  outro: "A jump is the space between two ticks. Start counting after the tick you are on.",
  hint: "Do not count the tick you start on. The first jump lands on the next one.",
  tag: "counts_the_start",
  rounds: [
    { station: "line", min: 0, max: 20, step: 1, from: 8, ask: "The train is at 8. It goes 5 stops forward. Slide it to where it stops.", ans: 13, trap: 12, why: "The first jump lands on 9, not on 8.", win: "Off we go! 8 + 5 = 13." },
    { station: "load", crates: [9, 6, 5, 8, 3], unit: " kg", ask: "The wagon needs 9 kg, then 6 kg more. Drag in crates to make that much.", ans: 15, trap: 14, why: "Count on 6 from 9: the first one is 10.", win: "Off we go! 9 + 6 = 15 kg." },
    { station: "line", min: 0, max: 20, step: 1, from: 15, ask: "The train is at 15. It goes 6 stops back. Slide it to where it stops.", ans: 9, trap: 10, why: "The first jump back lands on 14, not on 15.", win: "Off we go! 15 − 6 = 9." },
    { station: "line", min: 0, max: 20, step: 1, from: 7, ask: "The train is at 7. It goes 4 stops forward, then 3 more. Where does it stop?", ans: 14, trap: 13, why: "That is 7 jumps in all. The first one lands on 8.", win: "Off we go! 7 + 4 + 3 = 14." },
    { alt: [
      { station: "line", min: 0, max: 20, step: 1, from: 6, ask: "The train is at 6. It goes 7 stops forward. Slide it to where it stops.", ans: 13, trap: 12 },
      { station: "line", min: 0, max: 20, step: 1, from: 18, ask: "The train is at 18. It goes 5 stops back. Slide it to where it stops.", ans: 13, trap: 14 },
      { station: "load", crates: [7, 8, 6, 9, 4], unit: " kg", ask: "The wagon needs 7 kg, then 8 kg more. Drag in crates to make that much.", ans: 15, trap: 14 } ] },
  ],
}));
