// Moose Movie Night: Hook Them On. Skill K.NBT.A.1-2. Write a teen number as 10 + ones.
// The slip: the whole teen number is written again after the ten (16 = 10 + 16).
Sidekick.game(Sidekick.shell({
  shell: "moosemovie",
  title: "Moose Movie Night: Hook Them On",
  emoji: "🛹",
  premise: "The tiny car takes ten moose. Hook on a skateboard for every moose that does not fit!",
  outro: "A teen number is 10 and some ones. The 10 is part of the number.",
  hint: "10 sit in the car. Count on from 10 until you have them all.",
  tag: "writes_the_whole_teen_again",
  rounds: [
    { kind: "tow", n: 16 },
    { kind: "tow", n: 13 },
    { kind: "tow", n: 18, fix: true },
    { kind: "tow", n: 11 },
    { alt: [
      { kind: "tow", n: 15 },
      { kind: "tow", n: 19 },
      { kind: "tow", n: 12 }
    ] }
  ],
  spares: [
    { kind: "tow", n: 14 },
    { kind: "tow", n: 17 }
  ]
}));
