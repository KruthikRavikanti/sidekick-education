// Duck Pond Hats: One More Hat. Skill K.CC.B.4-4. The next number is one more; the one before is one less.
// The known slip: the same number again, or one more in place of one less.
Sidekick.game(Sidekick.shell({
  shell: "duckhats",
  title: "Duck Pond Hats: One More Hat",
  emoji: "🎩",
  premise: "These ducks love tall hats. Each one wants one more than the last. Or one less!",
  outro: "The next number is always one more.",
  hint: "First make it the same. Then put one on, or take one off.",
  tag: "one_more_or_less_unknown",
  pond: "sunset",
  rounds: [
    { tower: 4, step: 1, trap: 4 },
    { tower: 6, step: 1, trap: 6 },
    { tower: 5, step: -1, trap: 6 },
    { tower: 10, step: -1, trap: 11 },
    { alt: [
      { tower: 9, step: 1, trap: 9 },
      { tower: 8, step: -1, trap: 9 },
      { tower: 7, step: 1, trap: 7 }
    ] }
  ],
}));
