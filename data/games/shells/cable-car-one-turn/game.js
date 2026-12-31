// Cable Car: One Turn. Skill 4.NF.B.4-1. Know a/b is a x 1/b.
// The mistake: counting every mark as one step, also when a step covers two marks.
Sidekick.game(Sidekick.shell({
  shell: "cablecar",
  sky: "sunset",
  title: "Cable Car: One Turn",
  emoji: "🎡",
  premise: "One turn of the wheel moves the car by one fraction. The little posts want to trick you!",
  outro: "Three fourths is 3 times one fourth. Count the steps, not the posts.",
  hint: "How many posts does one turn go over?",
  tag: "every_mark_is_one_step",
  rounds: [
    { turns: 3, step: 4, posts: 8, hint: "The dotted hop is one turn. Make 3 hops like that." },
    { turns: 2, step: 3, posts: 6, hint: "6 small steps from 0 to 1. One third of them is 2." },
    { reach: [4, 5], posts: 10, hint: "One turn goes over 2 posts. How many hops to the hut?" },
    { turns: 5, step: 4, posts: 8, to: 2, hint: "8 small steps from 0 to 1. One fourth of them is 2." },
    { alt: [{ reach: [5, 6], posts: 12, hide: true }, { reach: [3, 4], posts: 12, hide: true }, { reach: [5, 8], posts: 16, hide: true }] }
  ],
  spares: [
    { turns: 2, step: 5, posts: 10, hint: "10 small steps from 0 to 1. One fifth of them is 2." },
    { turns: 5, step: 6, posts: 12, hint: "12 small steps from 0 to 1. One sixth of them is 2." },
    { turns: 3, step: 5, posts: 15, hint: "15 small steps from 0 to 1. One fifth of them is 3." },
    { turns: 4, step: 3, posts: 6, to: 2, hint: "6 small steps from 0 to 1. One third of them is 2." },
    { reach: [2, 3], posts: 9, hide: true, hint: "One turn goes over 3 posts. How many hops to the hut?" },
    { reach: [3, 5], posts: 10, hint: "One turn goes over 2 posts. How many hops to the hut?" }
  ],
}));
