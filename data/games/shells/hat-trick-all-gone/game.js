// Hat Trick: All Gone. Skill 3.OA.C.7-4. Division facts by thinking of the multiplication.
// The slip: taking 7 away once. 42 ÷ 7 is not 35, it is how many sevens fit in 42.
Sidekick.game(Sidekick.shell({
  shell: "hattrick",
  title: "Hat Trick: All Gone",
  emoji: "🐇",
  premise: "Too many rabbits! Take just enough hats off the wall and make every one of them vanish.",
  outro: "To divide, think times. How many sevens make 42? 6 × 7 = 42, so 42 ÷ 7 = 6.",
  hint: "One hat is not enough. Think of 5 hats first, then add more.",
  tag: "takes_one_group_away",
  rounds: [
    { hide: [24, 6] },
    { hide: [42, 7] },
    { hide: [40, 8] },
    { hide: [63, 9], ask: "9 rabbits fit in each hat. ? × 9 = 63. How many hats?" },
    { alt: [
      { hide: [56, 7] },
      { hide: [72, 8] },
      { hide: [27, 9] },
      { hide: [30, 3] }] }
  ],
  spares: [
    { hide: [21, 7] },
    { hide: [36, 6] },
    { hide: [45, 5] },
    { hide: [64, 8] }
  ],
}));
