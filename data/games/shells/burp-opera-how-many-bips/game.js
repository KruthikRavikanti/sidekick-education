// Burp Opera: How Many Bips? Skill 5.NBT.A.1-1. A digit is worth 10 times as much as the same digit one place to its right, so 100 times two places away.
// The mistake: "ten times" is said for any two places, however far they are from each other. The 5 in 5,000 is 100 times the 5 in 50, not 10 times.
Sidekick.game(Sidekick.shell({
  shell: "burpopera",
  title: "Burp Opera: How Many Bips?",
  emoji: "🐸",
  premise: "Bip and Bop sit on the same digit. But who burps louder? Call enough Bips to match one Bop!",
  outro: "One place to the left is ten times. Two places are ten times ten: 100 times.",
  hint: "Count the seats from Bip to Bop. Every seat is ten times as loud.",
  tag: "always_ten_times",
  rounds: [
    { kind: "crowd", num: "5,352", d: 5 },
    { kind: "seat", d: 3, from: -2, times: 100 },
    { kind: "crowd", num: "6.6", d: 6, tag: "stops_at_the_decimal_point" },
    { kind: "crowd", pair: ["7,200", "3,745"], d: 7, tag: "stops_at_the_decimal_point" },
    { alt: [
      { kind: "crowd", num: "74.7", d: 7 },
      { kind: "crowd", num: "49.93", d: 9, tag: "stops_at_the_decimal_point" },
      { kind: "crowd", num: "4,143", d: 4 }
    ] }
  ],
  spares: [
    { kind: "crowd", num: "2.808", d: 8 },
    { kind: "crowd", pair: ["72,000", "3,745"], d: 7 },
    { kind: "crowd", pair: ["36,218", "4,357"], d: 3 },
    { kind: "crowd", num: "2,527", d: 2 },
    { kind: "crowd", num: "3.13", d: 3 },
    { kind: "crowd", num: "8,384", d: 8 },
    { kind: "crowd", num: "0.565", d: 5 },
    { kind: "seat", d: 7, from: 0, times: 100 },
    { kind: "seat", d: 6, from: -1, times: 100 },
    { kind: "seat", d: 2, from: 0, times: 1000 },
    { kind: "crowd", num: "4.4", d: 4, tag: "stops_at_the_decimal_point" },
    { kind: "crowd", num: "29.9", d: 9, tag: "stops_at_the_decimal_point" }
  ]
}));
