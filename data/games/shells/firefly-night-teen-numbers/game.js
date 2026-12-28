// Firefly Night: Teen Numbers. Skill K.NBT.A.1-1. A teen number is one full lantern of ten and some more.
// The known slip: seeing 14 as 1 and 4.
Sidekick.game(Sidekick.shell({
  shell: "firefly",
  title: "Firefly Night: Teen Numbers",
  emoji: "✨",
  premise: "Catch fireflies to light the meadow. The lantern holds ten. The rest go in the jar!",
  outro: "A teen number is a full ten and some more.",
  hint: "Fill the lantern of ten first. Then catch the extra ones.",
  tag: "teen_as_two_digits",
  rounds: [
    { n: 12, trap: 3 },
    { n: 14, trap: 5 },
    { n: 17, trap: 8 },
    { n: 11, trap: 2 },
    { alt: [{ n: 16, trap: 7 }, { n: 13, trap: 4 }, { n: 18, trap: 9 }] }
  ],
}));
