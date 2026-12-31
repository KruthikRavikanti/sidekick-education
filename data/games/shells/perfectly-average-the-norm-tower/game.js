// Perfectly Average: The Norm Tower. Skill 6.SP.A.3-3. The mean as a fair share: add all, then divide by how many there are.
// The mistake: the numbers are added and not divided. 7, 3 and 2 give 12 and not 4.
Sidekick.game(Sidekick.shell({
  shell: "averagenorm",
  title: "Perfectly Average: The Norm Tower",
  emoji: "👔",
  premise: "The acrobats are sick. Send equal copies of Norm who reach just as high!",
  outro: "Put everything together, then share it equally. That is the mean.",
  hint: "How high is the whole tower? How many Norms share it?",
  tag: "adds_but_does_not_divide",
  rounds: [
    { kind: "tower", feet: [7, 3, 2] },
    { kind: "tower", feet: [1, 6, 3, 10] },
    { kind: "tower", feet: [1, 9, 4, 10] },
    { kind: "tower", feet: [2, 11, 4, 9, 9] },
    { alt: [
      { kind: "tower", feet: [12, 4, 11] },
      { kind: "tower", feet: [4, 15, 3, 10] },
      { kind: "tower", feet: [16, 6, 8] }
    ] }
  ],
  spares: [
    { kind: "tower", feet: [2, 6, 1] },
    { kind: "tower", feet: [5, 1, 2, 9, 3] },
    { kind: "tower", feet: [1, 4, 1, 2] },
    { kind: "tower", feet: [8, 3, 10] },
    { kind: "tower", feet: [4, 13, 7] }
  ]
}));
