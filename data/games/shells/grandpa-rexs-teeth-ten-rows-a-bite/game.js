// Grandpa Rex's Teeth: Ten Rows a Bite. Skill 4.NBT.B.5-2. 23 × 31 is 3 rows of 31 and 20 rows of 31.
// The mistake: the 2 in 23 is used as 2, so 2 × 31 = 62 stands where 620 belongs. The shell works out that slip for every trap.
Sidekick.game(Sidekick.shell({
  shell: "rexteeth",
  title: "Grandpa Rex's Teeth: Ten Rows a Bite",
  emoji: "🦖",
  premise: "Grandpa Rex's false teeth eat corn all by themselves. Get enough popcorn boxes ready!",
  outro: "The 2 in 23 means 20. So those rows are worth ten times as much.",
  hint: "One bite of the big teeth is 10 rows. How many rows is that in all?",
  tag: "tens_digit_used_as_ones",
  rounds: [
    { order: [12, 14], given: true, hint: "One big bite is 10 rows of 14." },
    { order: [23, 31], given: true, hint: "Two big bites are 20 rows. 2 × 31 = 62, and then ten times that." },
    { order: [34, 21], hint: "Tap a glass to switch teeth. Big teeth: 30 rows. Small teeth: 4 rows." },
    { order: [26, 34], hint: "Big teeth: 20 rows of 34. Small teeth: 6 rows of 34." },
    { alt: [{ order: [37, 25] }, { order: [32, 28] }, { order: [24, 41] }] },
  ],
  spares: [
    { order: [13, 21], given: true },
    { order: [24, 32], given: true },
    { order: [32, 31] },
    { order: [28, 24] },
    { order: [35, 22] },
  ],
}));
