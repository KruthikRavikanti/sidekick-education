// Zero-G Hall: Chair Pilot. Skill 7.NS.A.1-2, second game. p + q is a move of |q| from p, to the right or to the left.
// The known slip: moving the other way for a negative number.
Sidekick.game(Sidekick.shell({
  shell: "zerog",
  title: "Zero-G Hall: Chair Pilot",
  emoji: "🧯",
  premise: "You have an office chair and a fire extinguisher. One blast is one move. Where will you stop?",
  outro: "Adding a plus moves right. Adding a minus moves left.",
  hint: "Start at your place on the line. Plus goes right, minus goes left. Count the steps.",
  tag: "moves_wrong_way",
  rounds: [
    { kind: "ride", x: -6, b: 4, prize: "🍕" },
    { kind: "ride", x: 3, b: -7, prize: "🥪" },
    { kind: "ride", x: -2, b: -5, prize: "🎂" },
    { kind: "ride", x: 4, to: -5, prize: "🍩", ask: "You are at 4. A donut is at −5. Which blast gets you there?" },
    { alt: [
      { kind: "ride", x: -7, to: 5, prize: "🥨", ask: "You are at −7. A pretzel is at 5. Which blast gets you there?" },
      { kind: "ride", x: 6, to: -3, prize: "🧀", ask: "You are at 6. Some cheese is at −3. Which blast gets you there?" },
      { kind: "ride", x: -1, to: -8, prize: "🍌", ask: "You are at −1. A banana is at −8. Which blast gets you there?" }
    ] }
  ],
}));
