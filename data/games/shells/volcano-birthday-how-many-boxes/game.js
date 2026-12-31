// Volcano Birthday: How Many Boxes? Skill 2.NBT.A.1-1. Ten tens are one hundred: 100 candles are 10 boxes of ten, not 100 boxes.
// The known slip: "100 tens make a hundred". The child counts the ones and not the tens.
Sidekick.game(Sidekick.shell({
  shell: "volcanocake",
  title: "Volcano Birthday: How Many Boxes?",
  emoji: "🎂",
  sky: "day",
  premise: "Nana Lava turns 100! Candles come in boxes of ten. Order just enough boxes.",
  outro: "Ten tens make one hundred. Ten boxes of 10 are 100 candles.",
  hint: "One box fills one row of ten. Count rows, not candles.",
  tag: "counts_ones_not_tens",
  rounds: [
    { kind: "order", n: 100 },
    { kind: "came", n: 13, tag: "does_not_trade_ten_tens", hint: "One box has 10 candles. What do ten boxes make?" },
    { kind: "order", n: 140 },
    { kind: "cut", n: 17, tag: "does_not_trade_ten_tens" },
    { alt: [
      { kind: "order", n: 120 },
      { kind: "came", n: 16, tag: "does_not_trade_ten_tens" },
      { kind: "order", n: 180 }
    ] }
  ],
  spares: [
    { kind: "order", n: 200 },
    { kind: "order", n: 70 },
    { kind: "order", n: 150 },
    { kind: "came", n: 12, tag: "does_not_trade_ten_tens" },
    { kind: "came", n: 24, tag: "does_not_trade_ten_tens" },
    { kind: "cut", n: 14, tag: "does_not_trade_ten_tens" },
    { kind: "cut", n: 19, tag: "does_not_trade_ten_tens" }
  ]
}));
