// Sunburnt Sharks: The Burnt Edge. Skill 6.G.A.1-1. A right triangle is half of a rectangle.
// The slip: counting only the whole squares and leaving out the ones that the slanted side cuts.
Sidekick.game(Sidekick.shell({
  shell: "sharkscreen",
  title: "Sunburnt Sharks: The Burnt Edge",
  emoji: "🦈",
  premise: "Sharks burn easily, and only the fin sticks out. One blob of sunscreen covers one square.",
  outro: "A right triangle is half of its rectangle. The cut squares count too.",
  hint: "Two cut bits fit together and make one whole square.",
  tag: "counts_only_whole_squares",
  rounds: [
    { kind: "bits", wide: 4, high: 4, who: "Gary" },
    { kind: "bits", wide: 6, high: 3, who: "Linda" },
    { kind: "bits", wide: 7, high: 4, left: true, done: true, who: "Bruno", ask: "Pelican counted 9 whole squares and poured 9 for Bruno. Mend it!", hint: "Did he forget some squares? Look at the slanted edge." },
    { kind: "bits", wide: 8, high: 6, still: true, who: "Grandpa Finn", hint: "Draw a box around the fin in your head. The fin is half of it." },
    { alt: [
      { kind: "bits", wide: 10, high: 6, still: true, who: "Colossal Carl" },
      { kind: "bits", wide: 9, high: 6, still: true, left: true, who: "Aunt Doris" },
      { kind: "bits", wide: 8, high: 7, still: true, who: "Coach Mako" }] }
  ],
  spares: [
    { kind: "bits", wide: 5, high: 6, left: true, who: "Bruno", hint: "Fit all the cut bits first. Then count in rows." },
    { kind: "bits", wide: 6, high: 4, done: true, who: "Dora", ask: "Pelican counted 8 whole squares and poured 8 for Dora. Mend it!" },
    { kind: "bits", wide: 6, high: 6, who: "Pete" },
    { kind: "bits", wide: 8, high: 4, left: true, who: "Olga" },
    { kind: "bits", wide: 6, high: 4, who: "Vince" },
    { kind: "bits", wide: 10, high: 4, still: true, who: "Long Lou" },
    { kind: "bits", wide: 7, high: 6, still: true, left: true, who: "Nurse Nancy" }
  ],
}));
