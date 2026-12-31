// Big Bad Mouse: Who Goes in the Light? Skill 4.OA.A.1-2. Write "18 is 3 times as many as 6" as 18 = 3 x 6.
// The mistake: the numbers are written in the order they are read, so the big number gets multiplied: 18 x 3 = 6. In the light, 18 makes a shadow of 54.
Sidekick.game(Sidekick.shell({
  shell: "bigbadmouse",
  title: "Big Bad Mouse: Who Goes in the Light?",
  emoji: "🐘",
  room: "plum",
  premise: "It is dark, only eyes are shining. Send the right one to the lamp and scare Baron!",
  outro: "18 is 3 times as many as 6 means 18 = 3 × 6. The big number is what comes out.",
  hint: "Which number is the big one at the end? That is the shadow.",
  tag: "multiplies_the_big_number",
  rounds: [
    { kind: "cast", big: 18, times: 3, one: 6, other: 10 },
    { kind: "cast", big: 20, times: 5, one: 4, other: 9, words: 1 },
    { kind: "cast", big: 28, times: 4, one: 7, other: 10, words: 2 },
    { kind: "cast", big: 42, times: 7, one: 6, other: 12 },
    { alt: [
      { kind: "cast", big: 40, times: 8, one: 5, other: 12 },
      { kind: "cast", big: 24, times: 8, one: 3, other: 10, words: 1 },
      { kind: "cast", big: 27, times: 3, one: 9, other: 12, words: 2 }
    ] }
  ],
  spares: [
    { kind: "cast", big: 16, times: 2, one: 8, other: 10 },
    { kind: "cast", big: 30, times: 6, one: 5, other: 9, words: 1 },
    { kind: "cast", big: 45, times: 5, one: 9, other: 12, words: 2 }
  ]
}));
