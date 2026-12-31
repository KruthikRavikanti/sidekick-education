// Gnome Mower: Hay for the Cow. Skill 5.NF.B.4-3. The area of a patch with fraction sides is the part that is mowed.
// The known slip: giving the part that is not covered. 1/2 by 3/4 leaves 5 of 8 parts standing, and that child says 5/8.
Sidekick.game(Sidekick.shell({
  shell: "gnomemower",
  title: "Gnome Mower: Hay for the Cow",
  emoji: "🐄",
  premise: "Mow the patch before the fog comes. How many hay boxes does the cow get, and out of how many?",
  outro: "Tops tell how much is mowed, bottoms tell how many parts the whole lawn has. {3/4} by {1/2} covers {3/8}.",
  hint: "Rows meet columns. How many across, and how many down?",
  tag: "gives_the_uncovered_part",
  rounds: [
    { kind: "mow", wide: [3, 4], long: [1, 2], trap: 5 },
    { kind: "mow", wide: [2, 5], long: [2, 3], trap: 11, fog: true },
    { kind: "mow", wide: [1, 2], long: [3, 5], trap: 7, fog: true },
    { kind: "mow", wide: [3, 5], long: [3, 4], trap: 11, fog: true },
    { alt: [
      { kind: "mow", wide: [4, 5], long: [2, 3], trap: 7, fog: true },
      { kind: "mow", wide: [5, 6], long: [1, 2], trap: 7, fog: true },
      { kind: "mow", wide: [3, 4], long: [4, 5], trap: 8, fog: true }
    ] }
  ],
  spares: [
    { kind: "mow", wide: [1, 4], long: [2, 3], trap: 10 },
    { kind: "mow", wide: [1, 3], long: [1, 2], trap: 5, fog: true },
    { kind: "mow", wide: [2, 3], long: [5, 6], trap: 8, fog: true }
  ]
}));
