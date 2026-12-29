// Frog Hops: How Big a Jump?. Skill 3.OA.A.4-1.
// Finding the unknown factor: the frog must reach a bug in a set number of equal jumps and the child sets how big each jump is.
// The known slip: setting the jump size to a number already in the problem
Sidekick.game(Sidekick.shell({
  shell: "frog",
  title: "Frog Hops: How Big a Jump?",
  emoji: "🐸",
  premise: "The frog gets a set number of jumps. How big must each one be to land on the bug?",
  outro: "Jumps times jump size is where you land.",
  hint: "Skip count: try a jump size and see where the last jump lands.",
  tag: "uses_a_number_from_the_problem",
  rounds: [
    { fly: 12, hops: 3, trap: 3 },
    { fly: 20, hops: 4, trap: 4 },
    { fly: 24, hops: 4, trap: 8 },
    { fly: 30, hops: 5, trap: 5 },
    { alt: [{ fly: 28, hops: 4, trap: 4 }, { fly: 36, hops: 4, trap: 8 }, { fly: 40, hops: 5, trap: 5 }, { fly: 27, hops: 3, trap: 3 }, { fly: 35, hops: 5, trap: 6 }] },
  ],
}));
