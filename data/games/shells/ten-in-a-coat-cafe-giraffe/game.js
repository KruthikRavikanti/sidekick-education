// Ten in a Coat: Cafe Giraffe. Skill 1.NBT.B.2-1. Think of 10 ones as one ten: 23 ones are 2 tens and 3 ones.
// The known slip: ten ones are called ten tens, so every one in the bundle is counted as a ten.
Sidekick.game(Sidekick.shell({
  shell: "tencoat",
  title: "Ten in a Coat: Cafe Giraffe",
  emoji: "🎂",
  premise: "Cafe Giraffe is for tall guests only. Ten meerkats in one long coat make 1 tall guest!",
  outro: "Ten ones make 1 ten. 23 ones are 2 tens and 3 ones.",
  hint: "Ten in one coat are 1 tall guest. Count the full coats.",
  tag: "calls_ten_ones_ten_tens",
  rounds: [
    { kind: "coat", n: 10 },
    { kind: "coat", n: 14 },
    { kind: "coat", n: 23 },
    { kind: "coat", n: 25, coats: 1 },
    { alt: [
      { kind: "coat", n: 26 },
      { kind: "coat", n: 31 },
      { kind: "coat", n: 28 }
    ] }
  ],
  spares: [
    { kind: "coat", n: 20 },
    { kind: "coat", n: 30 },
    { kind: "coat", n: 13 },
    { kind: "coat", n: 17 },
    { kind: "coat", n: 24 },
    { kind: "coat", n: 21, coats: 1 },
    { kind: "coat", n: 32, coats: 2 }
  ]
}));
