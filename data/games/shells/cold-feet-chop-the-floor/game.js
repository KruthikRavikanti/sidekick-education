// Cold Feet: Chop the Floor. Skill 3.MD.C.5-2. Covered by n unit squares means an area of n square units, and all squares must be the same size.
// The slip: every piece is counted as one, big or small.
Sidekick.game(Sidekick.shell({
  shell: "coldfeet",
  floorColor: "mint",
  title: "Cold Feet: Chop the Floor",
  emoji: "🥋",
  premise: "Giant waffles, half waffles, what a mess! Chop them and glue them until all are the same.",
  outro: "Area counts squares of one size. No holes and no overlaps!",
  hint: "Is every piece as big as the small waffle on the plate?",
  tag: "pieces_of_any_size_count",
  rounds: [
    { kind: "chop", floor: "AAB/AAC" },
    { kind: "glue", floor: "A=/=B" },
    { kind: "chop", floor: "AABB/AABB" },
    { kind: "glue", floor: "A=B/.=C/D=." },
    { alt: [
      { kind: "mix", floor: "AAB=D/AACEF" },
      { kind: "mix", floor: "AABB/AABB/C=DE" },
      { kind: "mix", floor: "AA=/AAB/CC=" }
    ] }
  ],
  spares: [
    { kind: "chop", floor: "AAB/AA." },
    { kind: "chop", floor: "AABBC/AABBD" },
    { kind: "chop", floor: "AAB/AAC/DDE" },
    { kind: "glue", floor: "=A=B=" },
    { kind: "glue", floor: "=A/B=/=C" }
  ]
}));
