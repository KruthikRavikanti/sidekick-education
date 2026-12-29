// Sky Writer: Park on the Zeros. Skill 1.NBT.A.1-2. Slide 12 over the zeros of 100 to make 112.
// The known slip: writing 100 and then 12, so 10012.
Sidekick.game(Sidekick.shell({
  shell: "skywriter",
  title: "Sky Writer: Park on the Zeros",
  emoji: "☁️",
  premise: "Slide a gold cloud onto a big white one. Can the valley read your number?",
  outro: "One hundred twelve is 112. The 12 parks on the zeros.",
  hint: "The zeros keep places warm. Cover them with the gold cloud.",
  tag: "writes_what_is_heard",
  rounds: [
    { n: 47, base: 40, puffs: ["7", "4", "70"], trap: "407" },
    { n: 112, base: 100, puffs: ["21", "12", "2"], trap: "10012" },
    { n: 105, base: 100, puffs: ["50", "15", "5"], trap: "1005" },
    { n: 120, base: 100, puffs: ["20", "12", "2"], trap: "10020" },
    { alt: [
      { n: 117, base: 100, puffs: ["71", "7", "17"], trap: "10017" },
      { n: 113, base: 100, puffs: ["13", "30", "3"], trap: "10013" },
      { n: 118, base: 100, puffs: ["8", "18", "80"], trap: "10018" },
    ] },
  ],
}));
