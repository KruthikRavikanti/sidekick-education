// Firefly Night: Fill the Ten. Skill K.OA.A.4-1. Use a ten frame to find how many more make 10.
// The known slip: counting the filled spaces.
Sidekick.game(Sidekick.shell({
  shell: "firefly",
  title: "Firefly Night: Fill the Ten",
  emoji: "🌙",
  sky: "lake",
  premise: "The lantern shines when all ten spots are full. Catch just enough fireflies!",
  outro: "Count the empty spots. They tell how many more make 10.",
  hint: "Count the empty spots, not the full ones.",
  tag: "counts_the_filled_spaces",
  rounds: [
    { kind: "more", start: 7, trap: 7 },
    { kind: "more", start: 4, trap: 4 },
    { kind: "more", start: 9, trap: 9 },
    { kind: "more", start: 2, trap: 2 },
    { alt: [
      { kind: "more", start: 6, trap: 6 },
      { kind: "more", start: 3, trap: 3 },
      { kind: "more", start: 8, trap: 8 }
    ] }
  ],
}));
