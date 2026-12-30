// Volcano Birthday: What Is It Worth? Skill 2.NBT.A.1-3. The value of each digit in a 3-digit number: the 4 in 482 is 400.
// The mistake: one place off. The first digit is read as tens, as in 48, so the 4 in 482 becomes 40, and the 5 in 759 becomes 500.
Sidekick.game(Sidekick.shell({
  shell: "volcanocake",
  title: "Volcano Birthday: What Is It Worth?",
  emoji: "🌋",
  premise: "Nana Lava is a very old volcano. Light just as many candles as a digit is worth!",
  outro: "Hundreds, tens, ones. The place says how much a digit is worth.",
  hint: "Start at the end of the number: ones, then tens, then hundreds.",
  tag: "digit_one_place_off",
  rounds: [
    { kind: "light", n: 352, w: 0 },
    { kind: "light", n: 647, w: 1 },
    { kind: "blow", n: 555, w: 1 },
    { kind: "place", digits: [6, 4, 2], want: { 6: 60, 2: 200 } },
    { alt: [
      { kind: "light", n: 434, w: [0, 2] },
      { kind: "light", n: 525, w: [0, 2] },
      { kind: "light", n: 363, w: [0, 2] }
    ] }
  ],
  spares: [
    { kind: "light", n: 285, w: 0 },
    { kind: "light", n: 731, w: 1 },
    { kind: "light", n: 508, w: 0 },
    { kind: "light", n: 966, w: 1 },
    { kind: "blow", n: 333, w: 0 },
    { kind: "blow", n: 747, w: 1 },
    { kind: "blow", n: 662, w: 0 },
    { kind: "place", digits: [7, 3, 5], want: { 5: 500, 7: 70 } },
    { kind: "place", digits: [8, 1, 9], want: { 8: 80, 9: 900 } },
    { kind: "place", digits: [4, 7, 1], want: { 4: 40, 7: 7 } }
  ]
}));
