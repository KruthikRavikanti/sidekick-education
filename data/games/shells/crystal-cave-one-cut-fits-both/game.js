// Crystal Cave: One Cut Fits Both. Skill 5.NF.A.1-1. 2/3 and 1/4 both fit cuts of 12: 8/12 and 3/12.
// The known slip: taking the larger bottom, or changing the bottoms only.
Sidekick.game(Sidekick.shell({
  shell: "crystalcave", sky: "aqua",
  title: "Crystal Cave: One Cut Fits Both",
  emoji: "💎",
  premise: "Two crystals, two shard sizes. Turn the wheel to find light cuts that fit them both!",
  outro: "Same-size shards come from a number that both bottoms go into.",
  hint: "Which number do both bottom numbers count up to?",
  tag: "uses_the_larger_bottom",
  rounds: [
    { cut: [[1, 2], [1, 3]], trap: 3 },
    { cut: [[2, 3], [1, 4]], trap: 4, hint: "Count by 4s: 4, 8, 12. Which one do 3s hit too?" },
    { cut: [[1, 2], [3, 5]], trap: 5, hint: "Count by 5s until 2 goes into it as well." },
    { cut: [[3, 4], [5, 6]], trap: 6, hint: "Count by 6s. Does 4 go into it?" },
    { alt: [{ cut: [[2, 5], [3, 4]], trap: 5 }, { cut: [[1, 6], [3, 8]], trap: 8 }, { cut: [[2, 3], [3, 8]], trap: 8 }] },
  ],
}));
