// Snow Globe: Turn the Whole World. Skill 4.MD.C.5-2. A turn is a part of a full circle: a quarter of 360 is 90.
// The known slip: not connecting a turn to its degrees (a half turn is 50, a quarter turn is 25).
Sidekick.game(Sidekick.shell({
  shell: "snowglobe",
  title: "Snow Globe: Turn the Whole World",
  emoji: "🐧",
  premise: "Pom the penguin lives in a giant snow globe. Plan the turns, press the button, and watch her slide home!",
  kind: "maze",
  outro: "A full turn is 360°. A quarter turn is 90°. A half turn is 180°.",
  hint: "Which side of the globe must be the floor? A quarter turn is 90°.",
  tag: "turn_not_linked_to_degrees",
  rounds: [
    { map: [".#...", "##...", ".....", ".##..", "S...G"], cards: ["1/2", "1/4", "1"], sol: [1], trap: [0] },
    { map: ["...G.", "#.#..", "#...#", ".....", "..#S."], cards: ["50", "90", "180", "270"], sol: [2], trap: [0], ask: "She needs a half turn. How many degrees is that?" },
    { map: ["S....", "###..", ".#...", ".....", "...#G"], cards: ["90", "25", "270", "180"], sol: [0, 2], trap: [1, 2] },
    { map: ["....S", "..#.#", ".....", ".#..#", "G#..."], cards: ["75", "90", "3/4", "1/2"], sol: [2, 1], trap: [0, 1], why: "Three quarters of 360° is 270°. The card 75° is much less." },
    { alt: [
      { map: ["....G", "..#..", ".##..", "....#", "S.#.."], cards: ["50", "270", "90", "180"], sol: [3, 1], trap: [0, 1] },
      { map: ["G....", "..##.", "#.#..", ".#...", "....S"], cards: ["1/2", "25", "90", "270"], sol: [0, 2], trap: [0, 1] },
      { map: ["#..#.", "..#..", ".#...", "S....", "#...G"], cards: ["1/4", "25", "180", "90"], sol: [0, 3, 2], trap: [1, 3, 2] }
    ] }
  ],
}));
