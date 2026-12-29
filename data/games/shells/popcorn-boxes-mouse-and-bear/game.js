// Popcorn Boxes: Mouse and Bear. Skill 1.NBT.C.6-2. Use 8 - 5 = 3 to know 80 - 50 = 30.
// The known slip: not seeing the small fact, and counting back by ones.
Sidekick.game(Sidekick.shell({
  shell: "popcornbox",
  title: "Popcorn Boxes: Mouse and Bear",
  emoji: "🐭",
  sky: "blue",
  premise: "Mouse has single pieces. You have whole boxes. Do the same trick with tens!",
  outro: "8 − 5 = 3. So 8 tens − 5 tens = 3 tens. 80 − 50 = 30.",
  hint: "Look at Mouse's row. Do the same thing with boxes.",
  tag: "takes_ones_from_tens",
  rounds: [
    { kind: "take", mouse: true, a: 80, b: 50, trap: [0, 5] },
    { kind: "take", mouse: true, a: 60, b: 20, trap: [0, 2] },
    { kind: "left", mouse: true, a: 90, b: 60, trap: [8, 4], why: "That is 84. Take away 6 boxes, not 6 pieces." },
    { kind: "left", mouse: true, a: 50, b: 40, trap: [4, 6], why: "That is 46. Take away 4 boxes, not 4 pieces." },
    { alt: [
      { kind: "left", mouse: true, a: 70, b: 50, trap: [6, 5] },
      { kind: "left", mouse: true, a: 90, b: 30, trap: [8, 7] },
      { kind: "left", mouse: true, a: 60, b: 30, trap: [5, 7] }
    ] }
  ],
}));
