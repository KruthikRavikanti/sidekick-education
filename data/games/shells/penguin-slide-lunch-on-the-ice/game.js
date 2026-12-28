// Penguin Slide: Lunch on the Ice. Skill K.OA.A.1-1. Slide penguins on or splash them off, then throw one fish to each one on the ice.
// The known slip: counting everyone again, also the ones that left.
Sidekick.game(Sidekick.shell({
  shell: "penguinslide",
  title: "Penguin Slide: Lunch on the Ice",
  emoji: "🐟",
  premise: "Penguins slide on and splash off. Then it is lunch time: one fish each!",
  outro: "When some leave, count only the ones that stay.",
  hint: "Do the story first. Then one fish for each penguin on the ice.",
  tag: "counts_all_again",
  sky: "day",
  rounds: [
    { on: 3, more: 2, trap: 3 },
    { on: 6, off: 2, trap: 6 },
    { on: 5, more: 4, trap: 4 },
    { on: 7, off: 7, trap: 7 },
    { alt: [
      { on: 8, off: 3, trap: 8 },
      { on: 9, off: 4, trap: 9 },
      { on: 10, off: 4, trap: 10 },
    ] },
  ],
}));
