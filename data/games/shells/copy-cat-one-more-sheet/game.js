// Copy Cat: One More Sheet? Skill 3.OA.A.1-1. Read 5 × 7 as 5 groups of 7: 5 sheets in all, with 7 on each.
// The known slip: "times 5" is done as "5 more", so the first group is not counted (5 × 7 becomes 6 groups of 7, 42).
Sidekick.game(Sidekick.shell({
  shell: "copycat",
  title: "Copy Cat: One More Sheet?",
  emoji: "📄",
  premise: "Copy Cat runs the office copier. Every slam of the lid makes one more sheet. Know when to stop!",
  outro: "5 × 7 is 5 groups of 7 in all. The first group counts too.",
  hint: "The first number says how many sheets hang there in the end. Count them all.",
  tag: "counts_one_group_too_many",
  rounds: [
    { kind: "copy", n: 3, size: 4, what: "mouse" },
    { kind: "copy", n: 4, size: 6, blank: true, what: "fish" },
    { kind: "copy", n: 5, size: 3, have: 2, what: "frog" },
    { kind: "copy", n: 1, size: 8, have: 2, what: "chick", ask: "The boss wants 1 × 8 chicks. 2 sheets hang here." },
    { alt: [
      { kind: "copy", n: 6, size: 5, blank: true, what: "bug", ask: "6 bags. Every bag gets 5 bugs. Make the sheets!" },
      { kind: "copy", n: 7, size: 3, blank: true, what: "octopus", ask: "7 tanks. Every tank gets 3 octopuses. Make the sheets!" },
      { kind: "copy", n: 5, size: 8, blank: true, what: "bee", ask: "5 hives. Every hive gets 8 bees. Make the sheets!" }
    ] }
  ],
  spares: [
    { kind: "copy", n: 4, size: 5, what: "duck" },
    { kind: "copy", n: 2, size: 9, what: "frog" },
    { kind: "copy", n: 3, size: 7, blank: true, what: "duck" },
    { kind: "copy", n: 5, size: 2, blank: true, what: "chick" },
    { kind: "copy", n: 6, size: 2, have: 3, what: "bee" },
    { kind: "copy", n: 4, size: 8, have: 2, what: "mouse" },
    { kind: "copy", n: 1, size: 6, have: 3, what: "bug" },
    { kind: "copy", n: 2, size: 5, have: 4, what: "fish" }
  ]
}));
