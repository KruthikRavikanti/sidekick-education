// Ten in a Coat: The Wobbly Lift. Skill 1.NBT.B.2-2. Know that 11 to 19 are a ten and some ones: 15 is 1 ten and 5 ones.
// The known slip: the ten is counted again with the ones, so 15 is 1 ten and 15 ones.
Sidekick.game(Sidekick.shell({
  shell: "tencoat",
  place: "lift",
  title: "Ten in a Coat: The Wobbly Lift",
  emoji: "🧁",
  premise: "The lift goes up with exactly enough meerkats. Ten of them hide in the coat. Lure in the rest!",
  outro: "15 is 1 ten and 5 ones. The ten in the coat counts too.",
  hint: "Ten are in the coat already. Start at ten and count on.",
  tag: "counts_the_ten_again",
  rounds: [
    { kind: "lift", n: 13 },
    { kind: "lift", n: 17 },
    { kind: "lift", n: 12, have: 6 },
    { kind: "lift", n: 16, have: 2, ask: "The lift needs 16 meerkats. Ten are in the coat, 2 stand next to it." },
    { alt: [
      { kind: "lift", n: 15, ask: "15 is 1 ten and how many ones?" },
      { kind: "lift", n: 18, ask: "18 is 1 ten and how many ones?" },
      { kind: "lift", n: 19, ask: "19 is 1 ten and how many ones?" }
    ] }
  ],
  spares: [
    { kind: "lift", n: 14 },
    { kind: "lift", n: 11 },
    { kind: "lift", n: 10, have: 4 },
    { kind: "lift", n: 11, have: 5 },
    { kind: "lift", n: 14, have: 1, ask: "The lift needs 14 meerkats. Ten are in the coat, 1 stands next to it." },
    { kind: "lift", n: 19, have: 3, ask: "The lift needs 19 meerkats. Ten are in the coat, 3 stand next to it." }
  ]
}));
