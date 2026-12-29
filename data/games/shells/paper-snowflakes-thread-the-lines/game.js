// Paper Snowflakes: Thread the Lines. Skill GA-3-GSR.6.3-1. Draw every line of symmetry of a polygon.
// The known slip: counting the diagonals of a rectangle, or only 2 lines on a square.
Sidekick.game(Sidekick.shell({
  shell: "snowflake",
  sky: "dawn",
  title: "Paper Snowflakes: Thread the Lines",
  emoji: "🧵",
  premise: "Pull a thread from pin to pin. Every matching fold makes more lace.",
  outro: "A square has 4 lines of symmetry. A rectangle has only 2.",
  hint: "Try side to side, up and down, and corner to corner. Fold each one in your mind.",
  tag: "diagonals_of_a_rectangle",
  rounds: [
    { thread: "rect", trap: "diagonals" },
    { thread: "square", trap: "upright", hint: "A square matches corner to corner too." },
    { thread: "isosceles", tilt: 0, trap: "diagonals" },
    { thread: "para", trap: "diagonals", hint: "Do any two sides land on each other? Maybe no line works." },
    { alt: [{ thread: "tall", tilt: 20, trap: "diagonals" }, { thread: "rhombus", tilt: 15, trap: "one" }, { thread: "triangle", trap: "vertical" }] }
  ],
}));
