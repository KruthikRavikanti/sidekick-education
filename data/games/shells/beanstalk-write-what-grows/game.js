// Beanstalk: Write What Grows. Skill 4.OA.A.1-2. "18 is 3 times as many as 6" is written 18 = 3 × 6, and the bean does what the sign says.
// The known slip: writes 3 + 6 = 18.
Sidekick.game(Sidekick.shell({
  shell: "beanstalk",
  title: "Beanstalk: Write What Grows",
  emoji: "🌱",
  premise: "Beans grow on the back of a giant tortoise. Write the sign, and the bean does what it says!",
  outro: "Times as many means whole copies. Write it with ×.",
  hint: "3 times as many means 3 whole copies.",
  tag: "writes_plus_for_times",
  sky: "day",
  rounds: [
    { eq: [18, 3, 6], tiles: [9] },
    { eq: [40, 8, 5], tiles: [13], hint: "8 whole copies of 5 make the tall bean." },
    { eq: [28, 7, 4], form: 2, tiles: [11], hint: "The tall bean goes first: 28. Then its copies." },
    { eq: [45, 5, 9], form: 3, tiles: [14], hint: "5 copies of 9. Count by nines to find the tall bean." },
    { alt: [{ eq: [24, 6, 4], tiles: [10] }, { eq: [35, 5, 7], form: 2, tiles: [12] }, { eq: [27, 3, 9], form: 3, tiles: [12] }] },
  ],
}));
