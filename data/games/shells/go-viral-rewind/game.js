// Go Viral: Rewind. Skill 8.EE.A.1-2. Zero and negative exponents come from stepping back: each step divides.
// The known slip: 5^0 = 0, and 3^-2 = -9.
Sidekick.game(Sidekick.shell({
  shell: "govival",
  title: "Go Viral: Rewind",
  emoji: "💗",
  premise: "The post is everywhere. Rewind it, back to the first phone, and then further still.",
  outro: "Exponent 0 gives 1. Below 0 you get parts of 1, never minus numbers.",
  hint: "One step back divides by the base. Watch what happens at 1.",
  tag: "minus_power_is_minus_number",
  rounds: [
    { back: [5, 0], from: 2, trap: 0 },
    { back: [3, -2], from: 2, trap: -9 },
    { back: [2, -3], from: 2, trap: -8 },
    { back: [10, -1], from: 2, trap: -10 },
    { alt: [
      { back: [4, -2], from: 1, trap: -16 },
      { back: [2, -4], from: 1, trap: -16 },
      { back: [5, -2], from: 1, trap: -25 }
    ] }
  ]
}));
