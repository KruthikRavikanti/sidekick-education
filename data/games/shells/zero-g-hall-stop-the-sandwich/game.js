// Zero-G Hall: Stop the Sandwich. Skill 7.NS.A.1-1, second game. Opposite numbers combine to 0.
// The known slip: adding the sizes, so -5 + 5 becomes -10.
Sidekick.game(Sidekick.shell({
  shell: "zerog",
  title: "Zero-G Hall: Stop the Sandwich",
  emoji: "🥪",
  premise: "In space, nothing stops by itself. Strap thruster cans on a runaway sandwich and let go.",
  outro: "A number and its opposite add up to 0. Then everything stops.",
  hint: "Which way does it fly? Push it just as hard the other way.",
  tag: "opposites_make_double",
  rounds: [
    { kind: "stop", item: "🥪", name: "sandwich", v: 5, cans: [5, -5, -2] },
    { kind: "stop", item: "🦆", name: "rubber duck", v: -6, cans: [4, -6, 2, 3] },
    { kind: "stop", item: "🍕", name: "pizza", v: 8, cans: [-3, 8, -5, -4] },
    { kind: "stop", item: "☕", name: "coffee", v: -3.5, cans: [2, -3.5, 1, 1.5] },
    { alt: [{ kind: "stop", item: "🎂", name: "birthday cake", v: -7, cans: [5, -7, 2, 3] }, { kind: "stop", item: "🎸", name: "guitar", v: 9, cans: [-4, 9, -3, -5] }, { kind: "stop", item: "🧦", name: "sock", v: 6, cans: [-4.5, 6, -2, -1.5] }] }
  ],
}));
