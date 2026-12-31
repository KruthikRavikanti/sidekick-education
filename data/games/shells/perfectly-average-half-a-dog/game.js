// Perfectly Average: Half a Dog. Skill 6.SP.A.3-1. The mean is one number for the whole group, and it can be a number that nobody has.
// The mistake: the mean is rounded, because nobody can have 2.5 dogs. 0, 7, 2 and 1 give 2 and not 2.5.
Sidekick.game(Sidekick.shell({
  shell: "averagenorm",
  title: "Perfectly Average: Half a Dog",
  emoji: "🐕",
  premise: "Norm walks the dogs of a whole street. Exactly as many as average, even if that is 2.5.",
  outro: "One number stands for the whole group. Nobody has to have exactly that many.",
  hint: "How many dogs are there in all? Every Norm gets the same share.",
  tag: "mean_must_be_a_whole_number",
  rounds: [
    { kind: "dogs", dogs: [0, 7, 2, 1] },
    { kind: "dogs", dogs: [4, 0, 6, 3] },
    { kind: "dogs", dogs: [9, 1, 0, 4, 2], order: true },
    { kind: "dogs", dogs: [7, 0, 4, 1], whole: true, tag: "one_dog_too_many" },
    { alt: [
      { kind: "dogs", dogs: [9, 0, 5, 1] },
      { kind: "dogs", dogs: [8, 2, 1, 0, 9], whole: true, tag: "one_dog_too_many" },
      { kind: "dogs", dogs: [8, 3, 1, 2, 4] }
    ] }
  ],
  spares: [
    { kind: "dogs", dogs: [6, 0, 2, 1] },
    { kind: "dogs", dogs: [3, 3, 9, 3] },
    { kind: "dogs", dogs: [3, 0, 6, 2] },
    { kind: "dogs", dogs: [8, 0, 2, 1, 3] }
  ]
}));
