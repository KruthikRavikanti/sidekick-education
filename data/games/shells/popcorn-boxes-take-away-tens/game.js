// Popcorn Boxes: Munch the Tens. Skill 1.NBT.C.6-1. Subtract tens from tens.
// The known slip: 70 - 30 = 4.
Sidekick.game(Sidekick.shell({
  shell: "popcornbox",
  title: "Popcorn Boxes: Munch the Tens",
  emoji: "🎪",
  sky: "dawn",
  premise: "Hungry friends eat whole boxes. Work out how much popcorn is left!",
  outro: "7 tens take away 3 tens is 4 tens. So 70 − 30 = 40.",
  hint: "Think in boxes. Take away boxes, then count the tens.",
  tag: "forgets_answer_is_tens",
  rounds: [
    { kind: "take", a: 70, b: 30, trap: [0, 3] },
    { kind: "left", a: 90, b: 50, trap: [0, 4] },
    { kind: "left", a: 60, b: 40, trap: [0, 2] },
    { kind: "left", a: 80, b: 70, trap: [0, 1] },
    { alt: [
      { kind: "left", a: 80, b: 20, trap: [0, 6] },
      { kind: "left", a: 90, b: 40, trap: [0, 5] },
      { kind: "left", a: 70, b: 40, trap: [0, 3] }
    ] }
  ],
}));
