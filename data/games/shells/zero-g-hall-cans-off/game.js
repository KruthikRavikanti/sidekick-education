// Zero-G Hall: Cans Off. Skill 7.NS.A.1-3, second game. Subtracting a number is adding its opposite.
// The known slip: dropping the double negative, as if taking away -3 made the number smaller.
Sidekick.game(Sidekick.shell({
  shell: "zerog",
  title: "Zero-G Hall: Cans Off",
  emoji: "🥨",
  premise: "Someone strapped far too many thrusters on the snacks. Pull cans off until the claw can catch them.",
  outro: "Taking away a push is the same as adding the opposite push.",
  hint: "Take off a left push, and it goes more to the right.",
  tag: "drops_double_negative",
  rounds: [
    { kind: "pull", item: "🥨", name: "pretzel", v: -4, on: [-4, 3, -3], goal: 0 },
    { kind: "pull", item: "🧀", name: "cheese", v: 4, on: [-3, 5, 2], goal: 7 },
    { kind: "pull", item: "🍩", name: "donut", v: -2, on: [5, -4, -3], goal: -7 },
    { kind: "pull", item: "🐟", name: "goldfish", v: 3, on: [5, -2, -6, 6], goal: 0 },
    { alt: [{ kind: "pull", item: "🎂", name: "cake", v: -5, on: [-6, 4, -3], goal: 1 }, { kind: "pull", item: "🧸", name: "teddy", v: 2, on: [-7, 4, 5], goal: 9 }, { kind: "pull", item: "🍌", name: "banana", v: -1, on: [4, -8, 3], goal: -5 }] }
  ],
}));
