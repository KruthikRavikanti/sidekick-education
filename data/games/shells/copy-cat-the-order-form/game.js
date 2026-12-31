// Copy Cat: The Order Form. Skill 3.OA.A.1-3. Write a multiplication equation for a picture of equal groups: how many groups × how many in each = how many in all.
// The known slip: swaps the number of groups and the group size without noticing (4 sheets of 6 written as 6 × 4).
Sidekick.game(Sidekick.shell({
  shell: "copycat",
  title: "Copy Cat: The Order Form",
  emoji: "📝",
  premise: "The boss lost his sheets. Stamp the order form, and the copier makes exactly what you wrote!",
  outro: "4 sheets with 6 on each is 4 × 6. The other way round makes other sheets.",
  hint: "First count the sheets. Then count what is on one sheet.",
  tag: "groups_and_size_swapped",
  rounds: [
    { kind: "form", n: 3, size: 5, what: "fish" },
    { kind: "form", n: 2, size: 7, what: "mouse" },
    { kind: "form", n: 5, size: 2, wrote: true, what: "octopus" },
    { kind: "form", n: 4, size: 0, what: "duck", ask: "These sheets are empty! What order makes them again?" },
    { alt: [
      { kind: "form", n: 4, size: 6, what: "chick" },
      { kind: "form", n: 5, size: 4, what: "bug" },
      { kind: "form", n: 3, size: 8, wrote: "right", what: "frog" }
    ] }
  ],
  spares: [
    { kind: "form", n: 4, size: 2, what: "duck" },
    { kind: "form", n: 6, size: 1, what: "octopus" },
    { kind: "form", n: 5, size: 3, wrote: true, what: "bee" },
    { kind: "form", n: 3, size: 9, what: "chick" },
    { kind: "form", n: 5, size: 1, what: "frog" },
    { kind: "form", n: 7, size: 1, what: "fish" },
    { kind: "form", n: 3, size: 0, what: "bee", ask: "These sheets are empty! What order makes them again?" },
    { kind: "form", n: 5, size: 0, what: "mouse", ask: "These sheets are empty! What order makes them again?" }
  ]
}));
