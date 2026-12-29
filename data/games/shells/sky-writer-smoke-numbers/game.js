// Sky Writer: Smoke Numbers. Skill K.CC.A.3-2. Fly from dot to dot to write 0 to 20 in smoke.
// The known slip: writing 71 for 17, or a digit backward.
Sidekick.game(Sidekick.shell({
  shell: "skywriter",
  title: "Sky Writer: Smoke Numbers",
  emoji: "✈️",
  premise: "Write big numbers in the sky with smoke. The whole valley is watching!",
  outro: "Seventeen starts with the 1, even if you hear seven first.",
  hint: "Teen numbers start with a 1. Then comes the other number.",
  tag: "writes_teens_backward",
  rounds: [
    { n: 3, trap: "m3" },
    { n: 17, trap: "71" },
    { n: 20, trap: "02" },
    { n: 14, trap: "41" },
    { alt: [
      { n: 15, trap: "51" },
      { n: 16, trap: "61" },
      { n: 19, trap: "91" },
    ] },
  ],
}));
