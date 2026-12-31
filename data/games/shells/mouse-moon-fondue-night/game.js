// Mouse Moon: Fondue Night. Skill 5.NF.B.6-1. A fraction of a mixed number in a story: half of a recipe of 2 1/2.
// The known slip: 2 1/2 read as 2 times 1/2, so only 1 cheese goes in.
Sidekick.game(Sidekick.shell({
  shell: "mousemoon", sky: "gold",
  title: "Mouse Moon: Fondue Night",
  emoji: "🫕",
  premise: "Fondue night on the moon! Melt the recipe, then pull the ladder to take the right part.",
  outro: "2 {1/2} is 2 whole and a half more. Half of all of it is 1 {1/4}.",
  hint: "First the whole cheeses, then the part. Then make the steps fit.",
  tag: "mixed_number_as_times",
  rounds: [
    { pot: [2, 1, 2], of: [1, 2] },
    { pot: [1, 1, 2], of: [1, 3] },
    { hop: [3, 1, 2], whole: 2 },
    { pot: [2, 1, 2], of: [2, 3], words: ["full tank", "burns"], ask: "The buggy runs on 2 {1/2} cheeses. A trip burns {2/3} of the tank." },
    { alt: [{ pot: [1, 3, 4], of: [1, 2] }, { pot: [2, 2, 3], of: [1, 2] }, { hop: [2, 1, 2], whole: 3 }] },
  ],
  spares: [{ hop: [2, 3, 4], whole: 1 }, { pot: [2, 1, 3], of: [1, 2] }, { pot: [2, 1, 2], of: [1, 3] }, { pot: [1, 1, 2], of: [3, 4] }],
}));
