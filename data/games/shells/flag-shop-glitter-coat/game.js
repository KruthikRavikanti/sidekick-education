// Flag Shop: Glitter Coat. Skill 5.NF.B.6-2. Draw a model for a fraction of a fraction.
// The known slip: taking 2/3 of the whole flag, not 2/3 of the painted part.
Sidekick.game(Sidekick.shell({
  shell: "flagshop",
  title: "Flag Shop: Glitter Coat",
  emoji: "✨",
  premise: "Glitter only sticks to paint! Cut the flag into equal parts. Then rub glitter on some of the paint!",
  outro: "Take a share of the painted part. Then count it out of the whole flag.",
  hints: ["Cut the flag across so the paint splits into equal rows.", "Take the share from the yellow boxes only."],
  tag: "wrong_whole",
  sky: 3,
  rounds: [
    { kind: "model", a: [3, 4], b: [2, 3], given: true, ask: "{3/4} of the queen’s flag is painted. Glitter {2/3} of the paint!" },
    { kind: "model", a: [6, 7], b: [1, 3], given: true, ask: "{6/7} of the fish flag is painted. Glitter {1/3} of the paint!" },
    { kind: "model", a: [1, 2], b: [3, 4], ask: "Bees like yellow. Paint {1/2} of the flag. Glitter {3/4} of the paint!" },
    { kind: "model", a: [2, 3], b: [1, 2], ask: "Zoe paints {2/3} of a flag. {1/2} of her paint gets glitter!" },
    { alt: [{ kind: "model", a: [3, 5], b: [1, 2], ask: "Omar paints {3/5} of a flag. {1/2} of his paint gets glitter!" }, { kind: "model", a: [2, 5], b: [2, 3], ask: "Mei paints {2/5} of a flag. {2/3} of her paint gets glitter!" }, { kind: "model", a: [3, 4], b: [1, 3], ask: "Leo paints {3/4} of a flag. {1/3} of his paint gets glitter!" }] }
  ],
}));
