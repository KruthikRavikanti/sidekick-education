// Free Throw Lab: Fine or Fishy. Skill 7.SP.C.7-3. Results wobble round what we expect. Only far off is suspicious.
// The known slip: any difference from the expected number means something is broken.
Sidekick.game(Sidekick.shell({
  shell: "freethrow",
  title: "Free Throw Lab: Fine or Fishy",
  emoji: "🎲",
  premise: "Someone sneaked bad dice and bad robots into the lab. Find them, but do not blame the good ones.",
  outro: "Results almost never match exactly. Compare them with the normal wobble.",
  hint: "Test the good one 4 times. Results inside its pile are fine. Results far outside are fishy.",
  tag: "any_difference_is_broken",
  rounds: [
    { kind: "sort", prop: "die", what: "fives", of: 60, expect: 10, seq: [9, 13, 11, 7, 10, 12], sus: [13, 40, 8, 10], line: [0, 45, 5] },
    { kind: "sort", prop: "hoop", of: 40, expect: 20, seq: [22, 17, 20, 24, 19, 21], sus: [23, 38, 18, 3], line: [0, 40, 5] },
    { kind: "sort", prop: "die", what: "sixes", of: 120, expect: 20, seq: [18, 24, 21, 15, 20, 23], sus: [17, 24, 55, 1], line: [0, 60, 10] },
    { kind: "sort", prop: "hoop", of: 100, expect: 70, seq: [72, 65, 70, 76, 68, 73], sus: [66, 30, 74, 98], line: [20, 100, 10] },
    { alt: [
      { kind: "sort", prop: "die", what: "ones", of: 300, expect: 50, seq: [47, 56, 50, 42, 53, 49], sus: [44, 90, 55, 15], line: [0, 100, 10] },
      { kind: "sort", prop: "hoop", of: 50, expect: 25, seq: [27, 21, 25, 30, 23, 26], sus: [22, 28, 48, 5], line: [0, 50, 10] },
      { kind: "sort", prop: "die", what: "twos", of: 60, expect: 10, seq: [12, 8, 10, 14, 6, 9], sus: [32, 7, 13, 11], line: [0, 40, 5] }
    ] }
  ],
}));
