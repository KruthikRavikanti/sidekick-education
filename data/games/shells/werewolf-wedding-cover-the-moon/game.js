// Werewolf Wedding: Cover the Moon. Skill 4.MD.A.2-1. Word problems with hours and minutes: turn the hours into minutes first, then add or take away.
// The mistake: an hour is taken as 100 minutes, so 2 hours 15 minutes are 215 and not 135.
Sidekick.game(Sidekick.shell({
  shell: "werewolfwedding",
  title: "Werewolf Wedding: Cover the Moon",
  emoji: "🌕",
  premise: "Best man Kevin turns fluffy in the moonlight! Pull a cloud that hides the moon just long enough.",
  outro: "One hour is 60 minutes. Change the hours first, then add or take away.",
  hint: "How many minutes are in one hour? Think of a clock.",
  tag: "hour_as_a_hundred_minutes",
  rounds: [
    { kind: "whole", act: "arch", h: 1, m: 20 },
    { kind: "whole", act: "cake", h: 2, m: 10 },
    { kind: "then", act: "dinner", h: 1, m: 15, plus: 40 },
    { kind: "left", act: "dance", h: 2, m: 0, minus: 45 },
    { alt: [
      { kind: "then", act: "lamp", h: 1, m: 50, plus: 35 },
      { kind: "left", act: "lamp", h: 2, m: 30, minus: 40 },
      { kind: "whole", act: "lamp", h: 3, m: 5 }
    ] }
  ],
  spares: [
    { kind: "whole", act: "arch", h: 1, m: 35 },
    { kind: "whole", act: "cake", h: 2, m: 40 },
    { kind: "whole", act: "dance", h: 1, m: 45 },
    { kind: "then", act: "dinner", h: 2, m: 0, plus: 20 },
    { kind: "then", act: "dinner", h: 1, m: 10, plus: 50 },
    { kind: "left", act: "dance", h: 1, m: 30, minus: 25 },
    { kind: "left", act: "cake", h: 3, m: 0, minus: 10 }
  ]
}));
