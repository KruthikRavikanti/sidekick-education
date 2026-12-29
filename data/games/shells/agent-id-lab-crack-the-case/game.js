// Agent ID Lab: Crack the Case. Skill 4.NBT.A.2-1. Big numbers are two groups of three.
// The known slip: leaving out a zero, 30,456 for 304,056.
Sidekick.game(Sidekick.shell({
  shell: "agentcards",
  title: "Agent ID Lab: Crack the Case",
  emoji: "💼",
  premise: "A locked case, six wheels and one secret number. Dial it in!",
  outro: "Three wheels before the comma, three after. Zeros hold the empty places.",
  hint: "Read up to the word thousand. Dial that on the left side.",
  tag: "leaves_out_zeros",
  glass: "#e6dcff",
  crew: 4,
  rounds: [
    { kind: "dial", make: 215040, trap: [2, 1, 5, null, 4, 0], from: "words" },
    { kind: "dial", make: 52807, trap: [null, 5, 2, 8, null, 7], from: "parts" },
    { kind: "tape", talk: 60320, chips: ["three", "sixty", "thousand", "hundred", "six", "twenty"], want: ["sixty", "thousand", "three", "hundred", "twenty"], trap: ["six", "thousand", "three", "hundred", "twenty"] },
    { kind: "pull", split: 406030, trap: [4, 3, 1] },
    { alt: [
      { kind: "dial", make: 304056, trap: [3, 0, 4, null, 5, 6], from: "words" },
      { kind: "dial", make: 900012, trap: [9, 0, 0, null, 1, 2], from: "words" },
      { kind: "dial", make: 170603, trap: [1, 7, 0, 6, null, 3], from: "words" },
    ] },
  ],
}));
