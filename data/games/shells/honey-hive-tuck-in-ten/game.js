// Honey Hive: Tuck In Ten. Skill 1.NBT.C.4-4. Adding with a new ten, and the model that shows it.
// The known slip: 3 tens and 14 ones, with no trade.
Sidekick.game(Sidekick.shell({
  shell: "honeyhive",
  title: "Honey Hive: Tuck In Ten",
  emoji: "🍯",
  sky: "lantern",
  premise: "Some bees will not go to bed. Send them in, and pull a blanket over every ten!",
  outro: "Ten ones make a new ten. The rest start a new comb.",
  hint: "The comb has ten beds. When all ten are full, pull the blanket.",
  tag: "no_trade_for_a_ten",
  rounds: [
    { kind: "tuck", n: 36, add: 8, ask: "36 bees are in bed. 8 more dance around the lamp. Tuck them in!" },
    { kind: "tuck", n: 25, add: 7, ask: "25 bees are in bed. 7 more want one more story!" },
    { kind: "tuck", n: 18, add: 2, ask: "18 bees are in bed. 2 more need a drink of water!" },
    { kind: "tuck", n: 47, add: 5, ask: "47 bees are in bed. 5 more play hide and seek!" },
    { alt: [
      { kind: "tuck", n: 29, add: 6, ask: "29 bees are in bed. 6 more hop around the lamp!" },
      { kind: "tuck", n: 54, add: 9, ask: "54 bees are in bed. 9 more hop around the lamp!" },
      { kind: "tuck", n: 33, add: 8, ask: "33 bees are in bed. 8 more hop around the lamp!" }
    ] }
  ],
}));
