// Chipmunk Cheeks: Stuck in the Roof. Skill K.OA.A.2-2. Put together two groups (total unknown): both cheeks have to fit through the hatch.
// The slip: the two numbers are compared, and the smaller is taken away from the bigger (2 red and 5 green apples, "3").
Sidekick.game(Sidekick.shell({
  shell: "chipmunkcheeks",
  title: "Chipmunk Cheeks: Stuck in the Roof",
  emoji: "🐿️",
  premise: "Nibs comes home with both cheeks full. Slide the hatch open just wide enough for all of him!",
  outro: "Two groups together: count one group, then go on and count the other.",
  hint: "Make room for one cheek. Then go on for the other cheek.",
  tag: "takes_away_to_put_together",
  rounds: [
    { kind: "hatch", a: 5, b: 2, of: ["nut", "berry"] },
    { kind: "hatch", a: 1, b: 3, of: ["cookie", "carrot"], pick: true },
    { kind: "hatch", a: 6, b: 2, of: ["apple", "cheese"], scarf: true },
    { kind: "hatch", a: 7, b: 3, of: ["sock", "duck"], pick: true, ask: "7 socks and 3 ducks. All of it must go in! Open the hatch!" },
    { alt: [
      { kind: "hatch", a: 7, b: 2, of: ["apple", "ball"], scarf: true, ask: "7 apples in one cheek, 2 balls in the other. Open the hatch!" },
      { kind: "hatch", a: 1, b: 5, of: ["bear", "key"], scarf: true, ask: "1 teddy bear in one cheek, 5 keys in the other. Open the hatch!" },
      { kind: "hatch", a: 4, b: 1, of: ["duck", "cheese"], scarf: true, ask: "4 ducks in one cheek, 1 cheese in the other. Open the hatch!" }
    ] }
  ],
  spares: [
    { kind: "hatch", a: 1, b: 8, of: ["cheese", "nut"] },
    { kind: "hatch", a: 6, b: 4, of: ["berry", "carrot"] },
    { kind: "hatch", a: 6, b: 1, of: ["cookie", "bear"], pick: true },
    { kind: "hatch", a: 2, b: 4, of: ["key", "egg"], pick: true },
    { kind: "hatch", a: 5, b: 3, of: ["ball", "sock"], scarf: true },
    { kind: "hatch", a: 2, b: 8, of: ["duck", "nut"], scarf: true }
  ]
}));
