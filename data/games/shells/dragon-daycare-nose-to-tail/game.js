// Dragon Daycare: Nose to Tail. Skill 2.MD.A.1-2.
// Measuring when the object does not start at zero: a baby dragon lies on a ruler with its nose a few inches in, and the child pulls a bed out, inch by inch, as long as the dragon.
// The known slip: reading the number at the tail without checking where the nose is
Sidekick.game(Sidekick.shell({
  shell: "dragon",
  title: "Dragon Daycare: Nose to Tail",
  emoji: "🐲",
  premise: "Every baby dragon needs a bed that is just right. Measure from nose to tail!",
  outro: "Count the inch spaces from the nose to the tail.",
  hint: "The nose is not at 0! Count the spaces along the dragon.",
  tag: "reads_the_end_of_the_ruler",
  rounds: [
    { long: 5, start: 1, trap: 6 },
    { long: 4, start: 2, trap: 6 },
    { long: 7, start: 3, trap: 10 },
    { long: 6, start: 2, trap: 8 },
    { alt: [{ long: 5, start: 4, trap: 9 }, { long: 8, start: 1, trap: 9 }, { long: 3, start: 5, trap: 8 }, { long: 6, start: 3, trap: 9 }, { long: 7, start: 2, trap: 9 }] },
  ],
}));
