// Zero-G Hall: Chair Pilot. Skill 7.NS.A.1-2, second game. p + q is a move of |q| from p, to the right or to the left.
// The known slip: moving the other way for a negative number.
Sidekick.game(Sidekick.shell({
  shell: "zerog",
  title: "Zero-G Hall: Chair Pilot",
  emoji: "🧯",
  premise: "You have an office chair, a fire extinguisher and no brakes. Get to the hatch and stop.",
  outro: "Adding a plus moves right. Adding a minus moves left.",
  hint: "Your place changes by your speed every second. Plus goes right, minus goes left.",
  tag: "moves_wrong_way",
  rounds: [
    { kind: "ride", x: -6, to: 0, plan: [2, 0, 0, -2], prize: "🍕", ask: "Pizza is in the hatch at 0! Stop there, with speed 0." },
    { kind: "ride", x: 5, to: -4, plan: [-3, 0, 0, 3], prize: "🥪", ask: "A sandwich is in the hatch at −4! Stop there, with speed 0." },
    { kind: "ride", x: -2, v: -2, to: 3, plan: [2, 1, 1, 0, -2], prize: "🎂", ask: "Cake is in the hatch at 3! Stop there, with speed 0." },
    { kind: "ride", x: 7, v: -4, to: -6, plan: [1, 0, 0, 1, 0, 2], prize: "🍩", ask: "A donut is in the hatch at −6! Stop there, with speed 0." },
    { alt: [{ kind: "ride", x: -8, v: 3, to: 4, plan: [0, 0, 0, 0, -3], prize: "🥨", ask: "A pretzel is in the hatch at 4! Stop there, with speed 0." }, { kind: "ride", x: 6, v: -2, to: -4, plan: [0, 0, 0, 0, 0, 2], prize: "🧀", ask: "Cheese is in the hatch at −4! Stop there, with speed 0." }, { kind: "ride", x: -3, v: -1, to: 5, plan: [3, 0, 0, 0, -2], prize: "🍌", ask: "A banana is in the hatch at 5! Stop there, with speed 0." }] }
  ],
}));
