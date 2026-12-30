// Gnome Mower: Hay for the Cow. Skill 5.NF.B.4-3. The area of a patch with fraction sides is the part that is mowed.
// The known slip: giving the part that is not covered. 1/2 by 3/4 leaves 5 of 8 parts standing, and that child says 5/8.
Sidekick.game(Sidekick.shell({
  shell: "gnomemower",
  title: "Gnome Mower: Hay for the Cow",
  emoji: "🐄",
  premise: "Mow the patch from the order. Then set out one box for every part you mowed. The cow is hungry!",
  outro: "The area is the part you covered. {3/4} by {1/2} covers {3/8}.",
  hint: "Hay comes only from the light parts. Count those.",
  tag: "gives_the_uncovered_part",
  rounds: [
    { kind: "mow", wide: [3, 4], long: [1, 2], trap: 5 },
    { kind: "mow", wide: [2, 5], long: [2, 3], trap: 11 },
    { kind: "mow", wide: [1, 2], long: [3, 5], trap: 7 },
    { kind: "mow", wide: [3, 5], long: [3, 4], trap: 11 },
    { alt: [
      { kind: "mow", wide: [4, 5], long: [2, 3], trap: 7 },
      { kind: "mow", wide: [5, 6], long: [1, 2], trap: 7 },
      { kind: "mow", wide: [3, 4], long: [4, 5], trap: 8 }
    ] }
  ],
  spares: [
    { kind: "mow", wide: [1, 4], long: [2, 3], trap: 10 },
    { kind: "mow", wide: [1, 3], long: [1, 2], trap: 5 },
    { kind: "mow", wide: [2, 3], long: [5, 6], trap: 8 }
  ]
}));
