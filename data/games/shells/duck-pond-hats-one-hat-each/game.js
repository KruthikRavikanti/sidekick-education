// Duck Pond Hats: One Hat Each. Skill K.CC.B.4-1. Touch each thing once while saying one number.
// The known slip: skipping one, or counting one twice.
Sidekick.game(Sidekick.shell({
  shell: "duckhats",
  title: "Duck Pond Hats: One Hat Each",
  emoji: "🦆",
  premise: "Every duck wants one hat. Tap each duck just once, and count them all!",
  outro: "One duck, one hat, one number. That is counting!",
  hint: "Go slowly. One tap for each duck. Look for a duck with no hat.",
  tag: "skips_or_counts_twice",
  pond: "morning",
  rounds: [
    { hat: 5, shape: "row", trap: 6 },
    { hat: 8, shape: "rows", trap: 9 },
    { hat: 7, shape: "crowd", hide: true, trap: 6 },
    { hat: 11, shape: "crowd", trap: 12 },
    { alt: [
      { hat: 10, shape: "crowd", hide: true, trap: 9 },
      { hat: 9, shape: "crowd", hide: true, trap: 8 },
      { hat: 9, shape: "ring", trap: 10 }
    ] }
  ],
}));
