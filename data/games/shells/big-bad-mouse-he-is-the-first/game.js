// Big Bad Mouse: He Is the First. Skill 4.OA.A.1-1. Read 35 = 5 x 7 as "35 is 5 times as many as 7".
// The mistake: the first one is not counted. "5 times as many" becomes him and 5 more, so 42 and not 35, or 35 looks like only 4 times as many.
Sidekick.game(Sidekick.shell({
  shell: "bigbadmouse",
  title: "Big Bad Mouse: He Is the First",
  emoji: "🐭",
  premise: "Pip is tiny, but his shadow is not. Make it just tall enough to scare Baron the cat!",
  outro: "5 times as many is 5 of them in all. The first one counts too.",
  hint: "Count how many of him fit in the shadow. He is the first one.",
  tag: "first_one_does_not_count",
  rounds: [
    { kind: "grow", big: 21, times: 3, one: 7 },
    { kind: "grow", big: 40, times: 5, one: 8, hide: "big" },
    { kind: "hat", big: 24, times: 3, one: 8 },
    { kind: "grow", big: 54, times: 6, one: 9, hide: "times" },
    { alt: [
      { kind: "grow", big: 28, times: 4, one: 7, hide: "times" },
      { kind: "grow", big: 42, times: 7, one: 6, hide: "big" },
      { kind: "grow", big: 35, times: 5, one: 7, hide: "times" }
    ] }
  ],
  spares: [
    { kind: "grow", big: 32, times: 4, one: 8 },
    { kind: "grow", big: 45, times: 5, one: 9, hide: "times" },
    { kind: "hat", big: 30, times: 5, one: 6 },
    { kind: "hat", big: 40, times: 4, one: 10 }
  ]
}));
