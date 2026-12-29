// Goat Climb: Count On Up. Skill 1.OA.C.5-1. Count on from the larger addend.
// The known slip: counting the starting number as the first hop, 8, 9, 10.
Sidekick.game(Sidekick.shell({
  shell: "goatclimb",
  title: "Goat Climb: Count On Up",
  emoji: "🍎",
  sky: "dawn",
  premise: "There is an apple on the mountain! Put the goat on a ledge and hop up to it.",
  outro: "Start on the bigger number. Then count on: 8... 9, 10, 11.",
  hint: "Start on the bigger number. The first hop is the next number.",
  tag: "counts_the_start_as_a_hop",
  rounds: [
    { kind: "on", a: 8, b: 3, trap: 10 },
    { kind: "on", a: 9, b: 2, trap: 10 },
    { kind: "on", a: 3, b: 7, trap: 9 },
    { kind: "on", a: 2, b: 12, trap: 13 },
    { alt: [
      { kind: "on", a: 4, b: 9, trap: 12 },
      { kind: "on", a: 11, b: 3, trap: 13 },
      { kind: "on", a: 3, b: 9, trap: 11 }
    ] }
  ],
}));
